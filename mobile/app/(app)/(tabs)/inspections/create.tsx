import { useState } from 'react';
import { View, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import type { CreateInspectionInput, InspectionItemInput } from '@ssm/shared';
import { useTemplates, useTemplate } from '@/hooks/use-templates';
import { useCreateInspection } from '@/hooks/use-inspections';
import { useUploadFile } from '@/hooks/use-upload';
import { DynamicInspectionForm } from '@/components/forms/DynamicInspectionForm';
import { SitePicker } from '@/components/forms/SitePicker';
import { LocationDisplay } from '@/components/forms/LocationDisplay';
import { PhotoCapture } from '@/components/forms/PhotoCapture';
import { Text, Button, Card, Select, Spinner } from '@/components/ui';
import type { Coords } from '@/services/location.service';
import type { LocalPhoto } from '@/services/camera.service';
import Toast from 'react-native-toast-message';

type Step = 'setup' | 'form' | 'review';

export default function CreateInspectionScreen() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('setup');
  const [siteUuid, setSiteUuid] = useState('');
  const [templateUuid, setTemplateUuid] = useState('');
  const [items, setItems] = useState<InspectionItemInput[]>([]);
  const [coords, setCoords] = useState<Coords | null>(null);
  const [photos, setPhotos] = useState<LocalPhoto[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const createInspection = useCreateInspection();
  const uploadFile = useUploadFile();

  const { data: templatesData } = useTemplates({ limit: 50 });
  const templates = templatesData?.data ?? [];
  const { data: templateDetail, isLoading: loadingTemplate } = useTemplate(templateUuid);

  const templateOptions = templates.map((t) => ({
    value: t.uuid,
    label: t.name,
  }));

  const handleNext = () => {
    if (step === 'setup' && siteUuid && templateUuid) {
      setStep('form');
    }
  };

  const uploadPhotos = async (): Promise<string[]> => {
    const uuids: string[] = [];
    for (const photo of photos) {
      const result = await uploadFile.mutateAsync({
        uri: photo.uri,
        mimeType: 'image/jpeg',
        fileName: `inspection_${Date.now()}.jpg`,
      });
      uuids.push(result.uuid);
    }
    return uuids;
  };

  const handleSubmit = async (formItems: InspectionItemInput[]) => {
    setItems(formItems);
    setIsSubmitting(true);
    try {
      const attachmentUuids = photos.length > 0 ? await uploadPhotos() : undefined;

      await createInspection.mutateAsync({
        siteUuid,
        templateUuid,
        templateVersionNumber: templateDetail?.currentVersionNumber ?? 1,
        items: formItems,
        latitude: coords?.latitude ?? null,
        longitude: coords?.longitude ?? null,
        attachmentUuids,
      } as CreateInspectionInput);
      router.back();
    } catch {
      Toast.show({ type: 'error', text1: 'Eroare', text2: 'Nu s-a putut trimite inspecția.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveDraft = async (formItems: InspectionItemInput[]) => {
    setItems(formItems);
    setIsSubmitting(true);
    try {
      const attachmentUuids = photos.length > 0 ? await uploadPhotos() : undefined;

      await createInspection.mutateAsync({
        siteUuid,
        templateUuid,
        templateVersionNumber: templateDetail?.currentVersionNumber ?? 1,
        items: formItems,
        isDraft: true,
        latitude: coords?.latitude ?? null,
        longitude: coords?.longitude ?? null,
        attachmentUuids,
      } as CreateInspectionInput);
      router.back();
    } catch {
      Toast.show({ type: 'error', text1: 'Eroare', text2: 'Nu s-a putut salva ciorna.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (step === 'setup') {
    return (
      <ScrollView className="flex-1 bg-gray-50" contentContainerClassName="px-4 py-4 pb-32">
        <Text variant="h2" className="text-gray-900 mb-4">Configurare inspecție</Text>

        <SitePicker value={siteUuid} onChange={setSiteUuid} />

        <View className="h-4" />

        <LocationDisplay coords={coords} onCoordsChange={setCoords} />

        <View className="h-4" />

        <Select
          label="Șablon inspecție"
          placeholder="Selectează șablonul..."
          options={templateOptions}
          value={templateUuid || undefined}
          onChange={setTemplateUuid}
        />

        {templateDetail && (
          <Card className="mt-4">
            <Text variant="bodySmall" className="text-gray-900 font-medium">{templateDetail.name}</Text>
            {templateDetail.description && (
              <Text variant="caption" muted className="mt-1">{templateDetail.description}</Text>
            )}
            {templateDetail.currentStructure && (
              <Text variant="caption" muted className="mt-1">
                {templateDetail.currentStructure.sections.length} secțiuni,{' '}
                {templateDetail.currentStructure.sections.reduce((sum, s) => sum + s.questions.length, 0)} întrebări
              </Text>
            )}
          </Card>
        )}

        <View className="h-4" />

        <PhotoCapture
          label="Fotografii inspecție"
          photos={photos}
          onPhotosChange={setPhotos}
          maxPhotos={10}
        />

        <View className="h-6" />

        <Button
          variant="primary"
          size="lg"
          onPress={handleNext}
          disabled={!siteUuid || !templateUuid}
        >
          Continuă
        </Button>
      </ScrollView>
    );
  }

  if (step === 'form') {
    if (loadingTemplate || !templateDetail?.currentStructure) {
      return (
        <View className="flex-1 items-center justify-center bg-gray-50">
          <Spinner message="Se încarcă șablonul..." />
        </View>
      );
    }

    return (
      <DynamicInspectionForm
        structure={templateDetail.currentStructure}
        onSubmit={handleSubmit}
        onSaveDraft={handleSaveDraft}
        submitting={isSubmitting || createInspection.isPending}
      />
    );
  }

  return null;
}
