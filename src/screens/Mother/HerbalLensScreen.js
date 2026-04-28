import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as tf from '@tensorflow/tfjs';
import { bundleResourceIO, decodeJpeg } from '@tensorflow/tfjs-react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  Easing,
  Image,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { HERBS_DATA } from '../../data/herbs';

const { width, height } = Dimensions.get('window');

// --- AI CONFIGURATION ---
// Order MUST match Teachable Machine exactly. The model was trained on
// these 5 classes only — herbs in HERBS_DATA outside this list cannot
// be recognised by the camera and must be looked up via Herbal Garden.
// To add more, retrain the model and update both this array and the
// LABELS-to-HERBS_DATA matching in runPrediction.
const LABELS = ['Ginger', 'Raspberry Leaf', 'Blue Cohosh', 'Nothing', 'Pawpaw Leaf'];
const CONFIDENCE_THRESHOLD = 0.5; // Min probability to accept a prediction

const HerbalLensScreen = ({ navigation }) => {
  const [permission, requestPermission] = useCameraPermissions();
  const [capturedImage, setCapturedImage] = useState(null);
  const [analysisStep, setAnalysisStep] = useState(0); // 0=Cam, 1-4=Scan, 5=Result, 9=Fail
  const [foundHerb, setFoundHerb] = useState(null);
  const [isTfReady, setIsTfReady] = useState(false);
  const [model, setModel] = useState(null);
  const [modelError, setModelError] = useState(null);

  const cameraRef = useRef(null);
  const scanLineAnim = useRef(new Animated.Value(0)).current;
  const predictionHistory = useRef([]); // Keeps track of last 5 predictions

  const STEPS = [
    "Uploading Image...",
    "Scanning Herb Details...",
    "Checking Herbal Database...",
    "Verifying Safety Risks..."
  ];

  // 1. Load AI Model on Mount (extracted so users can retry)
  const loadModel = useCallback(async () => {
    setModelError(null);
    try {
      await tf.ready();
      const modelJson = require('../../assets/model/model.json');
      const modelWeights = require('../../assets/model/weights.bin');
      const loadedModel = await tf.loadLayersModel(bundleResourceIO(modelJson, modelWeights));
      setModel(loadedModel);
      setIsTfReady(true);
    } catch (err) {
      console.error("Model Error:", err);
      setModelError(err?.message || 'Could not load the AI model.');
    }
  }, []);

  useEffect(() => {
    loadModel();
  }, [loadModel]);

  // 2. Start Animation
  const startScanLine = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scanLineAnim, { toValue: 1, duration: 2000, easing: Easing.linear, useNativeDriver: true }),
        Animated.timing(scanLineAnim, { toValue: 0, duration: 0, useNativeDriver: true })
      ])
    ).start();
  };

  // 3. Take Picture & Analyze
  const takePicture = async () => {
    if (cameraRef.current && isTfReady) {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        base64: true, 
        skipProcessing: true,
      });
      
      setCapturedImage(photo.uri);
      setAnalysisStep(1); // Show Scanning UI
      startScanLine();

      // Stage the scan steps so the user sees progress, then run prediction
      setTimeout(() => setAnalysisStep(2), 500);
      setTimeout(() => setAnalysisStep(3), 1000);
      setTimeout(() => setAnalysisStep(4), 1500);
      setTimeout(() => runPrediction(photo.base64), 2000);
    }
  };

  // 4. The Real Brain Logic
  const runPrediction = async (base64) => { 
    try { 
      // A. Decode Image 
      const imgBuffer = tf.util.encodeString(base64, 'base64').buffer; 
      const raw = new Uint8Array(imgBuffer); 
      const imageTensor = decodeJpeg(raw); 
      
      // B. Resize & Normalize 
      const resized = tf.image.resizeBilinear(imageTensor, [224, 224]) 
        .toFloat() 
        .div(127.5) 
        .sub(1); 
      
      // C. Run Prediction 
      const result = await model.predict(resized.expandDims(0)); 
      const probabilities = await result.data(); 
      
      // D. Get Result 
      const maxProb = Math.max(...probabilities); 
      const maxIndex = probabilities.indexOf(maxProb); 
      const label = LABELS[maxIndex]; 
 
      // Clean up memory 
      tf.dispose([imageTensor, resized, result]); 
 
      console.log(`Final Decision: ${label} (${(maxProb * 100).toFixed(1)}%)`); 
 
      // E. Decision Logic (No History Buffer needed for single photo)

      // Check 1: Is it "Nothing" or is confidence too low?
      if (label === 'Nothing' || maxProb < CONFIDENCE_THRESHOLD) {
        console.log("--> Result: Not Found / Unsure"); 
        // Wait 1 second so user sees the scanning animation, then show fail 
        setTimeout(() => setAnalysisStep(9), 1000); 
      } 
      else { 
        // Check 2: Is it a valid herb in our database? 
        // Note: Using a loose match (includes) to catch "Raspberry Leaf" vs "Red Raspberry Leaf" 
        const herbData = HERBS_DATA.find(h => 
          label.toLowerCase().includes(h.name.toLowerCase()) || 
          h.name.toLowerCase().includes(label.toLowerCase()) 
        ); 
        
        if (herbData) { 
          console.log(`--> Result: Found ${herbData.name}`); 
          setFoundHerb(herbData); 
          setTimeout(() => setAnalysisStep(5), 1000); // Go to Success Screen 
        } else { 
          console.log(`--> Result: AI saw ${label} but it's not in HERBS_DATA`); 
          setTimeout(() => setAnalysisStep(9), 1000); // Go to Fail Screen 
        } 
      } 
 
    } catch (err) { 
      console.error("Analysis Error:", err.message); 
      Alert.alert("Error", "Could not analyze image."); 
      setAnalysisStep(0); // Reset to camera 
    } 
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setAnalysisStep(0);
    setFoundHerb(null);
  };

  // --- RENDER HELPERS ---

  const renderAnalysisOverlay = () => (
    <View style={styles.analysisOverlay}>
      <View style={styles.analysisHeader}>
        <Text style={styles.analysisTitle}>Analysing Herbs...</Text>
        <Text style={styles.analysisSub}>We are identifying this herb to keep you safe</Text>
      </View>
      <View style={styles.scanFrameContainer}>
        <Image source={{ uri: capturedImage }} style={styles.scanImage} />
        <Animated.View style={[styles.scanLine, { transform: [{ translateY: scanLineAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 300] }) }] }]} />
      </View>
      <View style={styles.stepsContainer}>
        {STEPS.map((label, index) => {
          const stepNumber = index + 1;
          const isDone = analysisStep > stepNumber;
          const isActive = analysisStep === stepNumber;
          return (
            <View key={index} style={styles.stepRow}>
              <View style={[
                styles.stepCircle,
                (isDone || isActive) && styles.stepCircleDone,
              ]}>
                {isDone ? (
                  <Ionicons name="checkmark" size={14} color="#FFF" />
                ) : isActive ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : null}
              </View>
              <Text style={[
                styles.stepText,
                (isDone || isActive) && styles.stepTextActive,
              ]}>
                {label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );

  const renderFailScreen = () => (
    <View style={styles.resultContainer}>
      <Image source={{ uri: capturedImage }} style={styles.backgroundImage} blurRadius={20} />
      <View style={styles.resultCard}>
        <View style={styles.handleBar} />
        
        <View style={{ alignItems: 'center', marginBottom: 20 }}>
          <MaterialCommunityIcons name="emoticon-confused-outline" size={60} color="#FFC107" />
          <Text style={styles.herbName}>Not Identified</Text>
          <Text style={[styles.bodyText, {textAlign: 'center', marginTop: 10}]}>
            We could not confirm what this herb is. It might be unsafe.
          </Text>
        </View>

        <TouchableOpacity 
          style={[styles.knowMoreBtn, { backgroundColor: '#4A90E2', borderColor: '#4A90E2' }]}
          onPress={() => {
            // Pass the image to the chat
            navigation.navigate('AskMidwife', { 
              herbContext: { name: 'Unknown Herb', image: { uri: capturedImage } } 
            });
          }}
        >
          <Text style={[styles.knowMoreText, { color: '#FFF' }]}>Send Photo to Midwife</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.retakeBtn} onPress={handleRetake}>
          <Text style={{color: '#4A90E2', fontWeight: 'bold'}}>Try Again</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderResultCard = () => (
    <View style={styles.resultContainer}>
      <Image source={{ uri: capturedImage }} style={styles.backgroundImage} blurRadius={10} />
      <View style={styles.resultCard}>
        <View style={styles.handleBar} />
        <View style={styles.resultHeader}>
          <View>
            <Text style={styles.herbName}>{foundHerb?.name}</Text>
            <Text style={styles.herbSciName}>{foundHerb?.localName}</Text>
          </View>
          <View style={[styles.badge, { backgroundColor: foundHerb?.safety === 'safe' ? '#E8F5E9' : '#FFEBEE' }]}>
            <Text style={[styles.badgeText, { color: foundHerb?.safety === 'safe' ? '#4CAF50' : '#D32F2F' }]}>
              {foundHerb?.safety?.toUpperCase()}
            </Text>
          </View>
        </View>
        <View style={styles.infoBox}>
          <Text style={styles.infoBoxText}>{foundHerb?.description}</Text>
        </View>
        <Text style={styles.sectionTitle}>About this herb</Text>
        <Text style={styles.bodyText} numberOfLines={4}>{foundHerb?.about}</Text>
        <TouchableOpacity style={styles.knowMoreBtn} onPress={() => navigation.navigate('HerbDetail', { herb: foundHerb })}>
          <Text style={styles.knowMoreText}>Know More</Text>
        </TouchableOpacity>
        <View style={styles.bottomActions}>
          <TouchableOpacity style={styles.retakeCircle} onPress={handleRetake}>
            <Ionicons name="camera" size={28} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  if (!permission) {
    return (
      <View style={styles.permissionContainer}>
        <ActivityIndicator size="large" color="#4A90E2" />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <MaterialCommunityIcons name="camera-off-outline" size={64} color="#4A90E2" />
        <Text style={styles.permissionTitle}>Camera Access Needed</Text>
        <Text style={styles.permissionMessage}>
          SafeMama+ needs your camera to scan herbs and check if they are safe.
        </Text>
        <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
          <Text style={styles.permissionButtonText}>Grant Camera Access</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.permissionSecondary} onPress={() => navigation.goBack()}>
          <Text style={styles.permissionSecondaryText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      {!isTfReady && (
        <View style={styles.loadingOverlay}>
          {modelError ? (
            <>
              <MaterialCommunityIcons name="alert-circle-outline" size={56} color="#FFC107" />
              <Text style={styles.loadingErrorTitle}>Could not load AI model</Text>
              <Text style={styles.loadingErrorText}>{modelError}</Text>
              <TouchableOpacity style={styles.loadingRetryBtn} onPress={loadModel}>
                <Text style={styles.loadingRetryText}>Retry</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.loadingBackBtn} onPress={() => navigation.goBack()}>
                <Text style={styles.loadingBackText}>Go Back</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <ActivityIndicator size="large" color="#4A90E2" />
              <Text style={{color:'#FFF', marginTop:10}}>Loading Brain...</Text>
            </>
          )}
        </View>
      )}

      {analysisStep === 0 && (
        <CameraView style={styles.camera} ref={cameraRef} facing="back">
          <View style={styles.cameraOverlay}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeBtn}>
              <Ionicons name="close" size={30} color="#FFF" />
            </TouchableOpacity>
            <View style={styles.scannerFrame} />
            <TouchableOpacity style={styles.captureBtn} onPress={takePicture}>
              <View style={styles.captureInner} />
            </TouchableOpacity>
          </View>
        </CameraView>
      )}

      {(analysisStep > 0 && analysisStep < 5) && renderAnalysisOverlay()}
      {analysisStep === 5 && renderResultCard()}
      {analysisStep === 9 && renderFailScreen()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  camera: { flex: 1 },
  cameraOverlay: { flex: 1, justifyContent: 'space-between', padding: 20 },
  closeBtn: { alignSelf: 'flex-start', marginTop: 30 },
  scannerFrame: { alignSelf: 'center', width: 280, height: 280, marginTop: -50, borderWidth: 2, borderColor: '#FFF', borderRadius: 20 },
  captureBtn: { alignSelf: 'center', width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.3)', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  captureInner: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#FFF' },
  loadingOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.8)', zIndex: 99, justifyContent: 'center', alignItems: 'center', padding: 30 },
  loadingErrorTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold', marginTop: 16, marginBottom: 8, textAlign: 'center' },
  loadingErrorText: { color: '#DDD', fontSize: 13, textAlign: 'center', marginBottom: 24, lineHeight: 20 },
  loadingRetryBtn: { backgroundColor: '#4A90E2', paddingVertical: 12, paddingHorizontal: 30, borderRadius: 30, marginBottom: 10 },
  loadingRetryText: { color: '#FFF', fontSize: 15, fontWeight: 'bold' },
  loadingBackBtn: { padding: 10 },
  loadingBackText: { color: '#FFF', fontSize: 13, opacity: 0.8 },
  
  // Analysis
  analysisOverlay: { flex: 1, backgroundColor: '#FFF', paddingHorizontal: 20, paddingTop: 60 },
  analysisHeader: { alignItems: 'center', marginBottom: 30 },
  analysisTitle: { fontSize: 20, fontWeight: 'bold', color: '#4A90E2' },
  analysisSub: { fontSize: 12, color: '#999', marginTop: 5 },
  scanFrameContainer: { width: width - 40, height: 300, borderRadius: 20, overflow: 'hidden', borderWidth: 2, borderColor: '#FFC107', marginBottom: 30 },
  scanImage: { width: '100%', height: '100%' },
  scanLine: { position: 'absolute', width: '100%', height: 4, backgroundColor: '#FFC107', elevation: 5 },
  stepsContainer: { paddingHorizontal: 10 },
  stepRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  stepCircle: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#E0E0E0', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  stepCircleDone: { backgroundColor: '#FFC107' },
  stepText: { fontSize: 16, color: '#CCC', fontWeight: '500' },
  stepTextActive: { color: '#333', fontWeight: 'bold' },

  // Results
  resultContainer: { flex: 1 },
  backgroundImage: { width: width, height: height * 0.5, position: 'absolute', top: 0 },
  resultCard: { marginTop: height * 0.4, flex: 1, backgroundColor: '#FFF', borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 25, elevation: 10 },
  handleBar: { width: 40, height: 4, backgroundColor: '#E0E0E0', borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  resultHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  herbName: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  herbSciName: { fontSize: 14, color: '#999', fontStyle: 'italic' },
  badge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  badgeText: { fontWeight: 'bold', fontSize: 12 },
  infoBox: { backgroundColor: '#E3F2FD', padding: 15, borderRadius: 15, marginBottom: 25 },
  infoBoxText: { color: '#4A90E2', fontSize: 14, lineHeight: 20, textAlign: 'center', fontWeight: '500' },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 10 },
  bodyText: { fontSize: 14, color: '#666', lineHeight: 22, marginBottom: 20 },
  knowMoreBtn: { borderWidth: 1, borderColor: '#999', paddingVertical: 12, borderRadius: 10, alignItems: 'center', marginBottom: 20 },
  knowMoreText: { color: '#666', fontWeight: '600' },
  bottomActions: { alignItems: 'center' },
  retakeCircle: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#4A90E2', justifyContent: 'center', alignItems: 'center', elevation: 5 },
  retakeBtn: { alignSelf: 'center', padding: 10 },
  permissionContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFF', padding: 30 },
  permissionTitle: { fontSize: 20, fontWeight: 'bold', color: '#333', marginTop: 20, marginBottom: 10 },
  permissionMessage: { fontSize: 14, color: '#666', textAlign: 'center', lineHeight: 22, marginBottom: 30 },
  permissionButton: { backgroundColor: '#4A90E2', paddingVertical: 14, paddingHorizontal: 30, borderRadius: 30, marginBottom: 12 },
  permissionButtonText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  permissionSecondary: { padding: 10 },
  permissionSecondaryText: { color: '#4A90E2', fontSize: 14, fontWeight: '600' },
});

export default HerbalLensScreen;