import os
import json
import urllib.request
import fitz  # PyMuPDF

def extract_text_from_pdf(pdf_path: str) -> str:
    text = ""
    try:
        doc = fitz.open(pdf_path)
        for page in doc:
            text += page.get_text() + "\n"
    except Exception as e:
        print(f"Error leyendo el PDF: {e}")
        return ""
    return text

def get_embedding(text: str) -> list:
    url = "http://localhost:11434/api/embeddings"
    data = {
        "model": "nomic-embed-text",
        "prompt": text
    }
    req = urllib.request.Request(
        url, 
        data=json.dumps(data).encode("utf-8"),
        headers={"Content-Type": "application/json"}
    )
    try:
        with urllib.request.urlopen(req) as response:
            result = json.loads(response.read().decode("utf-8"))
            return result.get("embedding", [])
    except Exception as e:
        print(f"Error obteniendo embedding: {e}")
        return []

def main():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    pdf_path = os.path.join(os.path.dirname(base_dir), "GUÍA PRACTICA PARA CORREGIR DEFECTOS.pdf")
    
    print("==================================================")
    print("  Generador de Base de Datos Vectorial (Local) ")
    print("==================================================")
    print("\n1. Leyendo PDF del manual...")
    context = extract_text_from_pdf(pdf_path)
    
    if not context:
        print("Error: No se pudo extraer el texto del PDF.")
        return

    chunk_size = 1000
    overlap = 200
    chunks = []
    
    for i in range(0, len(context), chunk_size - overlap):
        chunks.append(context[i:i+chunk_size])
        
    print(f"2. Se dividió el manual en {len(chunks)} fragmentos.")
    print("3. Generando embeddings (Esto tomará varios minutos, por favor espera)...")
    
    embeddings = []
    for i, chunk in enumerate(chunks):
        print(f"   -> Procesando fragmento {i+1} de {len(chunks)}...")
        emb = get_embedding(chunk)
        embeddings.append(emb)
        
    data = {
        "chunks": chunks,
        "embeddings": embeddings
    }
    
    out_path = os.path.join(base_dir, "embeddings.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(data, f)
        
    print(f"\n¡Éxito! Base de datos vectorial guardada en {out_path}.")
    print("A partir de ahora, el backend arrancará instantáneamente y las consultas serán veloces.")

if __name__ == "__main__":
    main()
