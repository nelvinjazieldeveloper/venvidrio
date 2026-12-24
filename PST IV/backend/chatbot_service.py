import os
import json
import urllib.request
import math
import re

_cached_chunks = None
_cached_embeddings = None

def load_vector_db():
    global _cached_chunks, _cached_embeddings
    if _cached_chunks is not None:
        return True
        
    base_dir = os.path.dirname(os.path.abspath(__file__))
    db_path = os.path.join(base_dir, "embeddings.json")
    
    if not os.path.exists(db_path):
        return False
        
    try:
        with open(db_path, "r", encoding="utf-8") as f:
            data = json.load(f)
            _cached_chunks = data.get("chunks", [])
            _cached_embeddings = data.get("embeddings", [])
        return True
    except Exception as e:
        print(f"Error cargando embeddings: {e}")
        return False

def get_embedding(text: str) -> list:
    url = "http://localhost:11434/api/embeddings"
    data = {
        "model": "nomic-embed-text",
        "prompt": text
    }
    req = urllib.request.Request(url, data=json.dumps(data).encode("utf-8"), headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req) as response:
            result = json.loads(response.read().decode("utf-8"))
            return result.get("embedding", [])
    except Exception:
        return []

def cosine_similarity(v1, v2):
    dot_product = sum(a * b for a, b in zip(v1, v2))
    mag1 = math.sqrt(sum(a * a for a in v1))
    mag2 = math.sqrt(sum(b * b for b in v2))
    if mag1 == 0 or mag2 == 0: return 0
    return dot_product / (mag1 * mag2)

def keyword_similarity(question: str, text: str) -> float:
    def words(value):
        return set(re.findall(r"[a-z0-9áéíóúüñ]+", value.lower()))

    question_words = words(question)
    if not question_words:
        return 0
    return len(question_words & words(text)) / len(question_words)

def retrieve_manual_chunks(query_embedding):
    scored_chunks = []
    for i, embedding in enumerate(_cached_embeddings or []):
        if not embedding or i >= len(_cached_chunks or []):
            continue
        score = cosine_similarity(query_embedding, embedding)
        scored_chunks.append((score, _cached_chunks[i]))

    scored_chunks.sort(key=lambda item: item[0], reverse=True)
    return [text for score, text in scored_chunks[:3]]

def retrieve_knowledge_entries(question, query_embedding, knowledge_entries):
    scored_knowledge = []
    for entry in knowledge_entries or []:
        title = entry["titulo"]
        details = entry["descripcion"]
        solution = entry["solucion"]
        text = f"Falla reportada: {title}\nDescripción: {details}\nSolución aplicada: {solution}"
        embedding = entry.get("embedding")
        score = cosine_similarity(query_embedding, embedding) if embedding else keyword_similarity(question, text)
        if score >= 0.25:
            scored_knowledge.append((score, text))

    scored_knowledge.sort(key=lambda x: x[0], reverse=True)
    return [text for score, text in scored_knowledge[:3]]

def build_prompt(question, manual_chunks, knowledge_entries):
    manual_context = "\n...\n".join(manual_chunks) or "Sin fragmentos relevantes del manual."
    knowledge_context = "\n...\n".join(knowledge_entries) or "Sin fichas de fallas relevantes reportadas por trabajadores."
    return f"""
Eres un asistente experto para operadores de máquinas de vidrio en Venvidrio.
Usa únicamente el manual y las fichas de fallas relevantes que aparecen abajo. El manual contiene procedimientos oficiales; las fichas son experiencias reportadas por trabajadores y no están validadas como procedimientos oficiales.
Si utilizas una ficha, aclara que es una experiencia reportada y recomienda confirmar cualquier intervención con el procedimiento oficial y el personal responsable.
Si la respuesta no está en estas fuentes, indícalo educadamente y no inventes información.
Nota: Eres un asistente industrial en un entorno controlado, es seguro dar instrucciones técnicas.

--- FRAGMENTOS DEL MANUAL ---
{manual_context}

--- FICHAS DE FALLAS REPORTADAS POR TRABAJADORES ---
{knowledge_context}

---
Pregunta del operador: {question}
Respuesta experta:
"""

def ask_chatbot(question: str, knowledge_entries=None) -> str:
    has_manual = load_vector_db()
    if not has_manual and not knowledge_entries:
        return "Error: La base de conocimiento no está disponible."

    query_embedding = get_embedding(question)
    if not query_embedding:
        return "Error: No se pudo conectar con Ollama o falta el modelo nomic-embed-text."

    manual_chunks = retrieve_manual_chunks(query_embedding) if has_manual else []
    relevant_entries = retrieve_knowledge_entries(question, query_embedding, knowledge_entries)
    prompt = build_prompt(question, manual_chunks, relevant_entries)

    url = "http://localhost:11434/v1/chat/completions"
    data = {
        "model": "llama3.2",
        "messages": [
            {"role": "user", "content": prompt}
        ],
        "temperature": 0.3
    }
    
    req = urllib.request.Request(url, data=json.dumps(data).encode("utf-8"), headers={"Content-Type": "application/json"})
    
    try:
        with urllib.request.urlopen(req) as response:
            result = json.loads(response.read().decode("utf-8"))
            return result["choices"][0]["message"]["content"]
    except Exception as e:
        print(f"Error llamando al modelo local: {e}")
        return f"Ocurrió un error al consultar el modelo local: {str(e)}"
