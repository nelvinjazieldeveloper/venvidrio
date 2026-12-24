import React, { useState, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Modal,
  ScrollView,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

type Message = {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
};

// Configuración de la URL de la API del backend
// En Android Emulator usa 10.0.2.2 en lugar de localhost
const API_BASE_URL = Platform.OS === 'android' ? 'http://10.0.2.2:8000' : 'http://localhost:8000';

export default function ChatScreen() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: '¡Hola! Soy el asistente virtual de Zona Caliente. ¿Tienes algún problema con una máquina o defecto en una botella?',
      sender: 'bot',
      timestamp: new Date(),
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isFichaVisible, setIsFichaVisible] = useState(false);
  const [fallaTitulo, setFallaTitulo] = useState('');
  const [fallaDescripcion, setFallaDescripcion] = useState('');
  const [fallaSolucion, setFallaSolucion] = useState('');
  const [reportadoPor, setReportadoPor] = useState('');
  const [isSavingFicha, setIsSavingFicha] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const sendMessage = async () => {
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText.trim(),
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question: userMessage.text }),
      });

      if (!response.ok) {
        throw new Error('Error en la comunicación con el servidor');
      }

      const data = await response.json();
      
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: data.answer,
        sender: 'bot',
        timestamp: new Date(),
      };
      
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: 'Lo siento, no pude conectarme al servidor. Por favor verifica tu conexión.',
        sender: 'bot',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const saveFicha = async () => {
    if (!fallaTitulo.trim() || !fallaDescripcion.trim() || !fallaSolucion.trim()) {
      Alert.alert('Faltan datos', 'Completa el nombre, la descripción y la solución de la falla.');
      return;
    }

    setIsSavingFicha(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/fichas-fallas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          titulo: fallaTitulo.trim(),
          descripcion: fallaDescripcion.trim(),
          solucion: fallaSolucion.trim(),
          reportado_por: reportadoPor.trim() || null,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || 'No se pudo guardar la ficha.');
      }

      setIsFichaVisible(false);
      setFallaTitulo('');
      setFallaDescripcion('');
      setFallaSolucion('');
      setReportadoPor('');
      Alert.alert('Ficha guardada', 'La IA podrá consultar esta experiencia en próximas preguntas.');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Verifica tu conexión e inténtalo de nuevo.';
      Alert.alert('No se guardó', message);
    } finally {
      setIsSavingFicha(false);
    }
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.sender === 'user';
    return (
      <View style={[styles.messageBubble, isUser ? styles.userBubble : styles.botBubble]}>
        <Text style={[styles.messageText, isUser ? styles.userText : styles.botText]}>
          {item.text}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.headerCopy}>
            <Text style={styles.headerTitle}>Asistente Venvidrio</Text>
            <Text style={styles.headerSubtitle}>Manual de Máquinas IS</Text>
          </View>
          <TouchableOpacity
            style={styles.addFichaButton}
            onPress={() => setIsFichaVisible(true)}
            accessibilityLabel="Compartir una falla y su solución"
          >
            <Ionicons name="add-circle-outline" size={20} color="#fff" />
            <Text style={styles.addFichaText}>Compartir falla</Text>
          </TouchableOpacity>
        </View>
      </View>
      
      <KeyboardAvoidingView 
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          contentContainerStyle={styles.messageList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
        />

        {isLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color="#0a7ea4" />
            <Text style={styles.loadingText}>El asistente está pensando...</Text>
          </View>
        )}

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Describe el problema de la máquina..."
            placeholderTextColor="#999"
            multiline
            maxLength={1000}
            onSubmitEditing={sendMessage}
            onKeyPress={(e) => {
              if (e.nativeEvent.key === 'Enter' && !e.nativeEvent.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
          />
          <TouchableOpacity 
            style={[styles.sendButton, !inputText.trim() ? styles.sendButtonDisabled : {}]} 
            onPress={sendMessage}
            disabled={!inputText.trim() || isLoading}
          >
            <Ionicons name="send" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      <Modal
        visible={isFichaVisible}
        animationType="slide"
        onRequestClose={() => setIsFichaVisible(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <KeyboardAvoidingView
            style={styles.modalKeyboardView}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <ScrollView contentContainerStyle={styles.modalContent} keyboardShouldPersistTaps="handled">
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.modalTitle}>Registrar una falla</Text>
                  <Text style={styles.modalSubtitle}>Comparte lo ocurrido y cómo lo resolvieron.</Text>
                </View>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setIsFichaVisible(false)}
                  accessibilityLabel="Cerrar formulario"
                >
                  <Ionicons name="close" size={22} color="#34434a" />
                </TouchableOpacity>
              </View>

              <Text style={styles.fieldLabel}>Nombre de la falla</Text>
              <TextInput
                style={styles.formInput}
                value={fallaTitulo}
                onChangeText={setFallaTitulo}
                placeholder="Ej. Rotura de cuello en sección"
                maxLength={150}
              />

              <Text style={styles.fieldLabel}>¿Qué observaron?</Text>
              <TextInput
                style={[styles.formInput, styles.multilineInput]}
                value={fallaDescripcion}
                onChangeText={setFallaDescripcion}
                placeholder="Describe el defecto, cuándo aparece y las condiciones relevantes."
                multiline
                maxLength={3000}
                textAlignVertical="top"
              />

              <Text style={styles.fieldLabel}>Solución aplicada</Text>
              <TextInput
                style={[styles.formInput, styles.multilineInput]}
                value={fallaSolucion}
                onChangeText={setFallaSolucion}
                placeholder="Indica qué acción corrigió la falla."
                multiline
                maxLength={3000}
                textAlignVertical="top"
              />

              <Text style={styles.fieldLabel}>Reportado por (opcional)</Text>
              <TextInput
                style={styles.formInput}
                value={reportadoPor}
                onChangeText={setReportadoPor}
                placeholder="Nombre del trabajador"
                maxLength={100}
              />

              <TouchableOpacity
                style={[styles.saveFichaButton, isSavingFicha && styles.saveFichaButtonDisabled]}
                onPress={saveFicha}
                disabled={isSavingFicha}
              >
                {isSavingFicha ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Ionicons name="save-outline" size={19} color="#fff" />
                    <Text style={styles.saveFichaText}>Guardar ficha</Text>
                  </>
                )}
              </TouchableOpacity>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#0a7ea4',
    padding: 16,
    paddingTop: Platform.OS === 'android' ? 40 : 16,
    borderBottomWidth: 1,
    borderBottomColor: '#005f7c',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerCopy: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#e0e0e0',
    marginTop: 4,
  },
  addFichaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
    borderRadius: 8,
  },
  addFichaText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  keyboardView: {
    flex: 1,
  },
  messageList: {
    padding: 16,
    paddingBottom: 20,
  },
  messageBubble: {
    maxWidth: '85%',
    padding: 12,
    borderRadius: 16,
    marginBottom: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: '#0a7ea4',
    borderBottomRightRadius: 4,
  },
  botBubble: {
    alignSelf: 'flex-start',
    backgroundColor: '#fff',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#eaeaea',
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  userText: {
    color: '#fff',
  },
  botText: {
    color: '#333',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    paddingHorizontal: 20,
  },
  loadingText: {
    marginLeft: 8,
    color: '#666',
    fontSize: 14,
    fontStyle: 'italic',
  },
  inputContainer: {
    zIndex: 1,
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eaeaea',
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    backgroundColor: '#f9f9f9',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    maxHeight: 120,
    minHeight: 48,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  sendButton: {
    backgroundColor: '#0a7ea4',
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  sendButtonDisabled: {
    backgroundColor: '#a0c8d7',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#f5f7f7',
  },
  modalKeyboardView: {
    flex: 1,
  },
  modalContent: {
    padding: 20,
    paddingBottom: 36,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  modalTitle: {
    color: '#173640',
    fontSize: 22,
    fontWeight: '700',
  },
  modalSubtitle: {
    color: '#64767b',
    fontSize: 14,
    marginTop: 5,
  },
  closeButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: '#e7eeee',
  },
  fieldLabel: {
    color: '#233f48',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 7,
    marginTop: 14,
  },
  formInput: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: '#ccd8da',
    borderRadius: 8,
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 11,
    color: '#253a40',
    fontSize: 15,
  },
  multilineInput: {
    minHeight: 112,
  },
  saveFichaButton: {
    minHeight: 50,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 24,
    backgroundColor: '#087b91',
    borderRadius: 8,
  },
  saveFichaButtonDisabled: {
    opacity: 0.65,
  },
  saveFichaText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
