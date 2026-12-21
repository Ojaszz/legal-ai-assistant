import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Image, Alert, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppContext } from '../context/AppContext';
import { useThemedStyles } from '../theme/ThemeContext';
import { useI18n } from '../i18n';
import GradientButton from '../components/GradientButton';

// Placeholder document preview (shown before the first scan)
const PLACEHOLDER_DOC = { uri: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&q=60' };

export default function OCRScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { pendingOcrAsset, setPendingOcrAsset, language } = useAppContext();
  const { t } = useI18n(language);
  const [isPicking, setIsPicking] = useState(false);
  const styles = useThemedStyles(makeStyles);

  const currentAsset = pendingOcrAsset;
  const canPreviewImage = Boolean(currentAsset?.uri && currentAsset?.mimeType?.startsWith('image/'));

  const savePendingAsset = (asset, sourceLabel) => {
    if (!asset) return;
    setPendingOcrAsset({ ...asset, sourceLabel });
  };

  const imageOptions = {
    allowsEditing: false,
    mediaTypes: ['images'],
    quality: 0.6,
    base64: true, // carry the bytes along so no file re-read is needed for images
  };

  const pickFromCamera = async () => {
    if (Platform.OS === 'web') {
      Alert.alert('Camera unavailable on web', 'Use Photos or Upload PDF instead, or open the app in Expo Go on your phone.');
      return;
    }

    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Camera Permission Needed', 'Please allow camera access to scan a document.');
      return;
    }

    setIsPicking(true);
    try {
      const result = await ImagePicker.launchCameraAsync(imageOptions);
      if (!result.canceled && result.assets?.[0]) {
        const asset = result.assets[0];
        savePendingAsset(
          {
            uri: asset.uri,
            name: asset.fileName || `Camera_Scan_${Date.now()}.jpg`,
            mimeType: asset.mimeType || 'image/jpeg',
            size: asset.fileSize,
            base64: asset.base64,
          },
          'Live camera capture'
        );
      }
    } finally {
      setIsPicking(false);
    }
  };

  const pickFromLibrary = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Photo Permission Needed', 'Please allow photo library access to import a document image.');
      return;
    }

    setIsPicking(true);
    try {
      const result = await ImagePicker.launchImageLibraryAsync(imageOptions);
      if (!result.canceled && result.assets?.[0]) {
        const asset = result.assets[0];
        savePendingAsset(
          {
            uri: asset.uri,
            name: asset.fileName || `Library_Scan_${Date.now()}.jpg`,
            mimeType: asset.mimeType || 'image/jpeg',
            size: asset.fileSize,
            base64: asset.base64,
          },
          'Photo library import'
        );
      }
    } finally {
      setIsPicking(false);
    }
  };

  const pickDocument = async () => {
    setIsPicking(true);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        multiple: false,
        type: ['application/pdf', 'image/*'],
      });

      if (!result.canceled && result.assets?.[0]) {
        const asset = result.assets[0];
        savePendingAsset(
          {
            uri: asset.uri,
            name: asset.name,
            mimeType: asset.mimeType || 'application/pdf',
            size: asset.size,
          },
          asset.mimeType?.startsWith('image/') ? 'Document image import' : 'PDF document import'
        );
      }
    } finally {
      setIsPicking(false);
    }
  };

  const startScan = () => {
    if (!currentAsset) {
      Alert.alert(t('ocr.title'), 'Use Camera, Photo Library, or Upload PDF before running OCR.');
      return;
    }
    navigation.navigate('OCRScanning');
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 14, paddingBottom: insets.bottom + 18 }]}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('ocr.title')}</Text>
        <TouchableOpacity
          onPress={() =>
            Alert.alert(
              'AI-Powered Scan',
              'Camera, gallery, and PDF intake are live. The selected image or PDF is sent to Google Gemini, which extracts the text and returns key points, risks, and important clauses.'
            )
          }
        >
          <Ionicons name="information-circle-outline" size={22} color={styles.colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <View style={styles.previewFrame}>
        {canPreviewImage ? (
          <Image source={{ uri: currentAsset.uri }} style={styles.previewImage} resizeMode="cover" />
        ) : currentAsset ? (
          <View style={styles.pdfPreview}>
            <Ionicons name="document-text-outline" size={52} color={styles.colors.primary} />
            <Text style={styles.pdfPreviewTitle}>{currentAsset.name}</Text>
            <Text style={styles.pdfPreviewSubtitle}>{currentAsset.sourceLabel}</Text>
          </View>
        ) : (
          <Image source={PLACEHOLDER_DOC} style={styles.previewImage} resizeMode="cover" />
        )}
        <View style={[styles.corner, styles.cornerTL]} />
        <View style={[styles.corner, styles.cornerTR]} />
        <View style={[styles.corner, styles.cornerBL]} />
        <View style={[styles.corner, styles.cornerBR]} />
      </View>

      <View style={styles.uploadRow}>
        <TouchableOpacity style={styles.uploadBtn} onPress={pickFromCamera} disabled={isPicking}>
          <Ionicons name="camera-outline" size={18} color={styles.colors.textPrimary} />
          <Text style={styles.uploadText}>{t('ocr.camera')}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.uploadBtn} onPress={pickFromLibrary} disabled={isPicking}>
          <Ionicons name="image-outline" size={18} color={styles.colors.textPrimary} />
          <Text style={styles.uploadText}>{t('ocr.photos')}</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.uploadRow, { marginTop: 12 }]}>
        <TouchableOpacity style={styles.uploadBtn} onPress={pickDocument} disabled={isPicking}>
          <Ionicons name="document-outline" size={18} color={styles.colors.textPrimary} />
          <Text style={styles.uploadText}>{t('ocr.uploadPdf')}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.uploadBtn}
          onPress={() => navigation.navigate('DocumentSummary')}
        >
          <Ionicons name="sparkles-outline" size={18} color={styles.colors.textPrimary} />
          <Text style={styles.uploadText}>{t('ocr.lastResult')}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.selectedInfo}>
        <Text style={styles.selectedLabel}>{t('ocr.selectedLabel')}</Text>
        <Text style={styles.selectedTitle}>{currentAsset?.name || t('ocr.selectedEmpty')}</Text>
        <Text style={styles.selectedMeta}>
          {currentAsset?.sourceLabel || t('ocr.selectedHint')}
        </Text>
      </View>

      <GradientButton
        title={isPicking ? t('ocr.preparing') : t('ocr.scanButton')}
        icon="arrow-forward"
        onPress={startScan}
        style={{ marginTop: 18 }}
        disabled={isPicking}
      />

      <Text style={styles.hint}>
        {t('ocr.hint')}
      </Text>
    </View>
  );
}

const makeStyles = ({ colors, fontScale }) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background, padding: 18 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
    title: { color: colors.textPrimary, fontSize: 20 * fontScale, fontWeight: '800' },
    previewFrame: {
      height: 260,
      borderRadius: 18,
      overflow: 'hidden',
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      marginBottom: 18,
    },
    previewImage: { width: '100%', height: '100%' },
    pdfPreview: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
    pdfPreviewTitle: {
      color: colors.textPrimary,
      fontSize: 15 * fontScale,
      fontWeight: '700',
      marginTop: 14,
      textAlign: 'center',
    },
    pdfPreviewSubtitle: {
      color: colors.textSecondary,
      fontSize: 12 * fontScale,
      marginTop: 4,
      textAlign: 'center',
    },
    corner: { position: 'absolute', width: 26, height: 26, borderColor: colors.accentCyan },
    cornerTL: { top: 10, left: 10, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 6 },
    cornerTR: { top: 10, right: 10, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 6 },
    cornerBL: { bottom: 10, left: 10, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 6 },
    cornerBR: { bottom: 10, right: 10, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 6 },
    uploadRow: { flexDirection: 'row', gap: 12 },
    uploadBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      borderRadius: 12,
      paddingVertical: 13,
      marginRight: 6,
    },
    uploadText: { color: colors.textPrimary, marginLeft: 8, fontSize: 13 * fontScale, fontWeight: '600' },
    selectedInfo: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      borderRadius: 14,
      padding: 14,
      marginTop: 16,
    },
    selectedLabel: {
      color: colors.primary,
      fontSize: 11.5 * fontScale,
      fontWeight: '700',
      textTransform: 'uppercase',
      marginBottom: 6,
    },
    selectedTitle: { color: colors.textPrimary, fontSize: 14 * fontScale, fontWeight: '700' },
    selectedMeta: { color: colors.textSecondary, fontSize: 12 * fontScale, marginTop: 4, lineHeight: 17 },
    hint: { color: colors.textMuted, fontSize: 11.5 * fontScale, textAlign: 'center', marginTop: 16, lineHeight: 16 },
  });