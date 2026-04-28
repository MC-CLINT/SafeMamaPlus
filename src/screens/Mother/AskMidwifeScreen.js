import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import {
    Alert,
    FlatList,
    Image,
    KeyboardAvoidingView,
    Platform,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';



// Dummy Initial Data
const INITIAL_MESSAGES = [
  {
    id: '1',
    text: "Welcome to Ask a Midwife. Send a photo of any herb you are unsure about, or describe your concern. A healthcare professional will review your message.",
    sender: 'system', // system, midwife, user
    time: 'Today',
    hasAudio: true // To show the speaker icon from your design
  }
];

const AskMidwifeScreen = ({ navigation, route }) => {
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [inputText, setInputText] = useState('');
  const flatListRef = useRef(null);

  // 2. Add this useEffect to catch the Herb Data
  useEffect(() => {
    if (route.params?.herbContext) {
      const herb = route.params.herbContext;
      
      // Create a message that looks like the user sent the photo
      const newPhotoMessage = {
        id: Date.now().toString(),
        text: `I have a question about ${herb.name}. Is it safe?`,
        sender: 'user',
        time: 'Now',
        attachedImage: herb.image // We pass the image here
      };

      setMessages(prev => [...prev, newPhotoMessage]);

      // Add the specific system message for image submissions
      const photoReceivedReply = {
        id: (Date.now() + 2).toString(),
        text: "Photo received. A midwife will analyze this herb and respond with safety information within 24 hours. Please do not use this herb until you receive a response. If this is an emergency, please go to your nearest hospital immediately.",
        sender: 'system',
        time: 'Just now'
      };
      setMessages(prev => [...prev, photoReceivedReply]);
      
      // Clear params so it doesn't add it again on refresh
      navigation.setParams({ herbContext: null });
    }
  }, [route.params?.herbContext]);

  // Function to handle sending a message
  const handleSend = () => {
    if (inputText.trim().length === 0) return;

    const newMessage = {
      id: Date.now().toString(),
      text: inputText,
      sender: 'user',
      time: 'Now'
    };

    setMessages(prev => [...prev, newMessage]);
    setInputText('');

    // SIMULATE MIDWIFE REPLY (For Demo Purposes)
    setTimeout(() => {
      const reply = {
        id: (Date.now() + 1).toString(),
        text: "Message received. The active midwife will reply as soon as possible, please expect a response shortly.",
        sender: 'midwife',
        time: 'Just now'
      };
      setMessages(prev => [...prev, reply]);
    }, 3000);
  };

  // Scroll to bottom when new message arrives
  useEffect(() => {
    flatListRef.current?.scrollToEnd({ animated: true });
  }, [messages]);

  const renderMessage = ({ item }) => {
    const isUser = item.sender === 'user';
    const isSystem = item.sender === 'system';

    if (isSystem) {
      return (
        <View style={styles.systemMessageContainer}>
          <Text style={styles.systemMessageText}>{item.text}</Text>
          {item.hasAudio && (
            <TouchableOpacity
              style={styles.audioIcon}
              onPress={() => Alert.alert('Coming Soon', 'Audio playback is not yet available.')}
            >
               <Ionicons name="volume-high-outline" size={20} color="#666" />
            </TouchableOpacity>
          )}
          <Text style={styles.timestamp}>{item.time}</Text>
        </View>
      );
    }

    return (
      <View style={[
        styles.messageBubble, 
        isUser ? styles.userBubble : styles.midwifeBubble
      ]}>
        {/* NEW: Render Attached Image if it exists */}
        {item.attachedImage && (
          <Image
            source={item.attachedImage}
            style={{ width: 150, height: 100, borderRadius: 8, marginBottom: 5 }}
            resizeMode="cover"
          />
        )}

        <Text style={[
          styles.messageText, 
          isUser ? styles.userText : styles.midwifeText
        ]}>
          {item.text}
        </Text>
        <Text style={[
          styles.timeText, 
          isUser ? { color: 'rgba(255,255,255,0.7)' } : { color: '#999' }
        ]}>
          {item.time}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#4A90E2" barStyle="light-content" />
      
      {/* 1. Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Ionicons name="chatbubbles-outline" size={28} color="#FFF" style={{ marginRight: 8 }} />
            <View>
              <Text style={styles.headerTitle}>Ask A Midwife</Text>
              <Text style={styles.headerSubtitle}>🕑 Usually responds within 24hours</Text>
            </View>
          </View>
        </View>
      </View>

      {/* 2. Chat Area */}
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.chatContainer}
        showsVerticalScrollIndicator={false}
      />

      {/* 3. Input Area */}
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"} 
        keyboardVerticalOffset={Platform.OS === "ios" ? 20 : 0}
      >
        <View style={styles.inputWrapper}>
          
          {/* The "Send Photo" Pill (Floating above input) */}
          <View style={styles.suggestionContainer}>
            <TouchableOpacity style={styles.photoPill} onPress={() => navigation.navigate('HerbalLens')}>
              <Ionicons name="camera" size={16} color="#4A90E2" />
              <Text style={styles.photoPillText}>Send Photo</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.inputContainer}>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => Alert.alert('Coming Soon', 'Voice messages are not yet available.')}
            >
              <Ionicons name="mic" size={24} color="#4A90E2" />
            </TouchableOpacity>
            
            <TextInput
              style={styles.textInput}
              placeholder="Type your message..."
              placeholderTextColor="#999"
              value={inputText}
              onChangeText={setInputText}
              multiline
            />
            
            <TouchableOpacity 
              style={[styles.sendButton, { backgroundColor: inputText.length > 0 ? '#4A90E2' : '#B0BEC5' }]} 
              onPress={handleSend}
              disabled={inputText.length === 0}
            >
              <Ionicons name="send" size={20} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6F5',
  },
  // Header
  header: {
    backgroundColor: '#4A90E2',
    paddingTop: 50,
    paddingBottom: 25,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    elevation: 4,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  backButton: {
    padding: 8,
    marginRight: 10,
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
  },
  headerSubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
  },
  
  // Chat List
  chatContainer: {
    padding: 20,
    paddingBottom: 20,
  },
  
  // Message Bubbles
  systemMessageContainer: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    elevation: 1,
    borderLeftWidth: 4,
    borderLeftColor: '#4A90E2',
  },
  systemMessageText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  audioIcon: {
    alignSelf: 'flex-end',
    marginTop: 8,
  },
  timestamp: {
    fontSize: 10,
    color: '#999',
    marginTop: 8,
  },
  
  messageBubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 16,
    marginBottom: 10,
  },
  userBubble: {
    backgroundColor: '#4A90E2',
    alignSelf: 'flex-end',
    borderBottomRightRadius: 2,
  },
  midwifeBubble: {
    backgroundColor: '#FFFFFF',
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 2,
    elevation: 1,
  },
  messageText: {
    fontSize: 15,
  },
  userText: { color: '#FFF' },
  midwifeText: { color: '#333' },
  timeText: {
    fontSize: 10,
    alignSelf: 'flex-end',
    marginTop: 4,
  },

  // Input Area
  inputWrapper: {
    backgroundColor: 'transparent',
    paddingBottom: 20,
  },
  suggestionContainer: {
    paddingHorizontal: 20,
    marginBottom: 10,
    alignItems: 'flex-start',
  },
  photoPill: {
    flexDirection: 'row',
    backgroundColor: '#E3F2FD',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: '#BBDEFB',
  },
  photoPillText: {
    color: '#4A90E2',
    fontWeight: '600',
    fontSize: 12,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    marginHorizontal: 15,
    borderRadius: 30,
    paddingHorizontal: 10,
    paddingVertical: 5,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  iconButton: {
    padding: 10,
    backgroundColor: '#F5F6F5',
    borderRadius: 20,
    marginRight: 5,
  },
  textInput: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 10,
    fontSize: 16,
    color: '#333',
    maxHeight: 100,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 5,
  },
});

export default AskMidwifeScreen;