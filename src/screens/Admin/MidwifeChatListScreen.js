import { Ionicons } from '@expo/vector-icons';
import { Alert, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const chats = [
  { id: '1', name: 'Akosua Mensah', message: 'Is this leaf safe for tea?', time: '2m', unread: 2, image: require('../../assets/images/splash2.png') },
  { id: '2', name: 'Esi Doe', message: 'Thank you, the pain is gone.', time: '1h', unread: 0, image: require('../../assets/images/splash2.png') },
  { id: '3', name: 'Fatima Ahmed', message: '[Photo Sent]', time: '3h', unread: 1, image: require('../../assets/images/splash2.png') },
];

const MidwifeChatListScreen = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Patient Consultations</Text>
      </View>

      <FlatList
        data={chats}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.chatItem}
            onPress={() => Alert.alert('Coming Soon', `Chat with ${item.name} is not yet available.`)}
          >
            <Image source={item.image} style={styles.avatar} />
            <View style={styles.chatContent}>
              <View style={styles.chatHeader}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.time}>{item.time}</Text>
              </View>
              <Text style={[styles.message, item.unread > 0 && styles.messageBold]} numberOfLines={1}>
                {item.message}
              </Text>
            </View>
            {item.unread > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{item.unread}</Text>
              </View>
            )}
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, paddingTop: 50, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#EEE' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', marginLeft: 15 },
  chatItem: { flexDirection: 'row', padding: 15, backgroundColor: '#FFF', marginBottom: 1 },
  avatar: { width: 50, height: 50, borderRadius: 25, marginRight: 15 },
  chatContent: { flex: 1, justifyContent: 'center' },
  chatHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  name: { fontWeight: 'bold', fontSize: 16 },
  time: { color: '#999', fontSize: 12 },
  message: { color: '#666' },
  messageBold: { color: '#333', fontWeight: 'bold' },
  badge: { backgroundColor: '#4CAF50', width: 20, height: 20, borderRadius: 10, justifyContent: 'center', alignItems: 'center', alignSelf: 'center', marginLeft: 10 },
  badgeText: { color: '#FFF', fontSize: 10, fontWeight: 'bold' },
});

export default MidwifeChatListScreen;