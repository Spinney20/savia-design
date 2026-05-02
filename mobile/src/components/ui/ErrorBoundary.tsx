import { Component, type ReactNode } from 'react';
import { View, Text, Pressable } from 'react-native';
import { AlertOctagon } from 'lucide-react-native';
import { colors } from '@/theme';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

/** Root-level error boundary — catches unhandled React errors and shows recovery UI. */
export class ErrorBoundary extends Component<Props, State> {
  override state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  private handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  override render() {
    if (this.state.hasError) {
      return (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, backgroundColor: '#f9fafb' }}>
          <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: '#fef2f2', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
            <AlertOctagon size={32} color={colors.danger} />
          </View>
          <Text style={{ fontSize: 18, fontWeight: '600', color: '#111827', marginBottom: 8, textAlign: 'center' }}>
            Ceva nu a mers bine
          </Text>
          <Text style={{ fontSize: 14, color: '#6b7280', marginBottom: 24, textAlign: 'center' }}>
            A apărut o eroare neașteptată. Încercați din nou.
          </Text>
          <Pressable
            onPress={this.handleRetry}
            style={{ paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12, backgroundColor: colors.primary.DEFAULT }}
          >
            <Text style={{ color: '#fff', fontSize: 14, fontWeight: '600' }}>Reîncearcă</Text>
          </Pressable>
        </View>
      );
    }

    return this.props.children;
  }
}
