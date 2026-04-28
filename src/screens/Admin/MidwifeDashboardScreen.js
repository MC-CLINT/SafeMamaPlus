import React from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

const MidwifeDashboardScreen = ({ navigation }) => {

  const stats = {
    activePatients: 124,
    criticalAlerts: 3,
    newMessages: 8
  };

  const recentAlerts = [
    { id: 1, name: 'Ama K.', issue: 'Reported Bleeding', time: '10 min ago', severity: 'high' },
    { id: 2, name: 'Felicia O.', issue: 'Scanned "Blue Cohosh"', time: '2 hrs ago', severity: 'medium' },
    { id: 3, name: 'Esi M.', issue: 'Severe Headache', time: '5 hrs ago', severity: 'high' },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#4A90E2" />
      
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Good Afternoon,</Text>
          <Text style={styles.midwifeName}>Midwife Beatrice</Text>
        </View>
        <Image 
          source={require('../../assets/images/splash2.png')} 
          style={styles.avatar} 
        />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <TouchableOpacity
            style={[styles.statCard, styles.criticalCard]}
            onPress={() => Alert.alert('Coming Soon', 'The full Critical Alerts list is not yet available.')}
          >
            <View style={styles.iconCircleRed}>
              <MaterialCommunityIcons name="alert-decagram" size={24} color="#D32F2F" />
            </View>
            <Text style={styles.statNumber}>{stats.criticalAlerts}</Text>
            <Text style={styles.statLabel}>Critical Alerts</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.statCard, styles.messageCard]}
            onPress={() => navigation.navigate('MidwifeChatList')}
          >
            <View style={styles.iconCircleBlue}>
              <Ionicons name="chatbubbles" size={24} color="#1976D2" />
            </View>
            <Text style={styles.statNumber}>{stats.newMessages}</Text>
            <Text style={styles.statLabel}>New Messages</Text>
          </TouchableOpacity>
        </View>

        {/* Alerts List */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>⚠️ Priority Attention Needed</Text>
          <TouchableOpacity
            onPress={() => Alert.alert('Coming Soon', 'The full alerts list is not yet available.')}
          >
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>

        {recentAlerts.map((alert) => (
          <TouchableOpacity
            key={alert.id}
            style={styles.alertItem}
            onPress={() => Alert.alert('Coming Soon', `Patient detail view for ${alert.name} is not yet available.`)}
          >
            <View style={[styles.severityIndicator, { backgroundColor: alert.severity === 'high' ? '#D32F2F' : '#FFA000' }]} />
            <View style={styles.alertContent}>
              <Text style={styles.patientName}>{alert.name}</Text>
              <Text style={styles.alertIssue}>{alert.issue}</Text>
            </View>
            <View style={styles.alertMeta}>
              <Text style={styles.alertTime}>{alert.time}</Text>
              <TouchableOpacity
                style={styles.callBtn}
                onPress={() => Alert.alert('Coming Soon', `Calling ${alert.name} is not yet available.`)}
              >
                <Ionicons name="call" size={16} color="#FFF" />
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        ))}

        {/* Trends Chart Mockup */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>📊 Regional Herb Trends</Text>
        </View>
        
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Most Scanned This Week</Text>
          <View style={styles.barContainer}>
            <Text style={styles.barLabel}>Ginger (Safe)</Text>
            <View style={styles.barTrack}><View style={[styles.barFill, { width: '80%', backgroundColor: '#4CAF50' }]} /></View>
          </View>
          <View style={styles.barContainer}>
            <Text style={styles.barLabel}>Pawpaw Leaf (Risk)</Text>
            <View style={styles.barTrack}><View style={[styles.barFill, { width: '45%', backgroundColor: '#D32F2F' }]} /></View>
          </View>
          <Text style={styles.insightText}>
            <Ionicons name="information-circle" size={14} /> 
            {" "}Spike in Pawpaw leaf scans in the Eastern region.
          </Text>
        </View>

        <TouchableOpacity 
          onPress={() => navigation.goBack()} 
          style={styles.backLink}
        >
          <Text style={styles.backLinkText}>← Return to Mother App</Text>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F7F6' },
  header: {
    backgroundColor: '#4A90E2',
    paddingTop: 60, paddingBottom: 30, paddingHorizontal: 20,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderBottomLeftRadius: 30, borderBottomRightRadius: 30,
  },
  greeting: { color: 'rgba(255,255,255,0.85)', fontSize: 14 },
  midwifeName: { color: '#FFF', fontSize: 22, fontWeight: 'bold' },
  avatar: { width: 50, height: 50, borderRadius: 25, borderWidth: 2, borderColor: '#FFF' },
  content: { flex: 1, padding: 20 },
  statsGrid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 25 },
  statCard: { width: '48%', backgroundColor: '#FFF', borderRadius: 16, padding: 15, elevation: 2, alignItems: 'center' },
  criticalCard: { borderTopWidth: 3, borderTopColor: '#D32F2F' },
  messageCard: { borderTopWidth: 3, borderTopColor: '#1976D2' },
  iconCircleRed: { backgroundColor: '#FFEBEE', padding: 10, borderRadius: 20, marginBottom: 10 },
  iconCircleBlue: { backgroundColor: '#E3F2FD', padding: 10, borderRadius: 20, marginBottom: 10 },
  statNumber: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  statLabel: { fontSize: 12, color: '#666', marginTop: 4 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, marginTop: 10 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#444' },
  seeAll: { color: '#4A90E2', fontWeight: 'bold' },
  alertItem: { backgroundColor: '#FFF', borderRadius: 12, padding: 15, marginBottom: 10, flexDirection: 'row', alignItems: 'center', elevation: 1 },
  severityIndicator: { width: 4, height: '100%', borderRadius: 2, marginRight: 15 },
  alertContent: { flex: 1 },
  patientName: { fontWeight: 'bold', fontSize: 16, color: '#333' },
  alertIssue: { color: '#555', fontSize: 13, marginTop: 2 },
  alertMeta: { alignItems: 'flex-end' },
  alertTime: { fontSize: 11, color: '#999', marginBottom: 5 },
  callBtn: { backgroundColor: '#4CAF50', padding: 8, borderRadius: 20 },
  chartCard: { backgroundColor: '#FFF', padding: 15, borderRadius: 16, elevation: 1, marginBottom: 40 },
  chartTitle: { fontSize: 14, fontWeight: 'bold', marginBottom: 15, color: '#555' },
  barContainer: { marginBottom: 12 },
  barLabel: { fontSize: 12, color: '#666', marginBottom: 5 },
  barTrack: { height: 8, backgroundColor: '#EEE', borderRadius: 4 },
  barFill: { height: '100%', borderRadius: 4 },
  insightText: { fontSize: 12, color: '#4A90E2', fontStyle: 'italic', marginTop: 10 },

  backLink: {
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 40, // Extra padding for bottom scrolling
    padding: 15,
  },
  backLinkText: {
    color: '#4A90E2',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default MidwifeDashboardScreen;