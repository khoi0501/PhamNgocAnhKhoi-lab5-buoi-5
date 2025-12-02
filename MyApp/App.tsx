import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useState, ReactNode } from 'react';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

const palette = {
  blueLight: '#8AC6FF',
  blueMid: '#1C6DD0',
  blueDark: '#0F4C81',
  gray: '#DAE6F2',
  white: '#FFFFFF',
  black: '#000000',
};

const INPUT_HEIGHT = 50;
const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.2.2:5073/api/accounts';

type AccountResponse = {
  id: number;
  email: string;
};

type ApiError = Error & { status?: number };

const postJson = async <T, Body extends object>(
  path: string,
  body: Body,
): Promise<T> => {
  const response = await fetch(`${API_BASE_URL}/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error: ApiError = new Error(
      payload?.message ?? 'Có lỗi xảy ra, vui lòng thử lại.',
    );
    error.status = response.status;
    throw error;
  }
  return payload as T;
};

export default function App() {
  const [screen, setScreen] = useState<'login' | 'register' | 'home'>('login');
  const [account, setAccount] = useState<AccountResponse | null>(null);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.wrapper}
      >
        {screen === 'login' && (
          <LoginScreen
            onRegister={() => setScreen('register')}
            onSuccess={(user) => {
              setAccount(user);
              setScreen('home');
            }}
          />
        )}
        {screen === 'register' && (
          <RegisterScreen
            onBack={() => setScreen('login')}
            onSuccess={() => setScreen('login')}
          />
        )}
        {screen === 'home' && account && (
          <HomeScreen
            account={account}
            onLogout={() => {
              setAccount(null);
              setScreen('login');
            }}
          />
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

type LoginScreenProps = {
  onRegister: () => void;
  onSuccess: (account: AccountResponse) => void;
};

const LoginScreen = ({ onRegister, onSuccess }: LoginScreenProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleLogin = async () => {
    if (!email || !password) {
      setFeedback('Vui lòng nhập email và mật khẩu.');
      return;
    }
    try {
      setFeedback(null);
      setLoading(true);
      const account = await postJson<AccountResponse, LoginRequest>('login', {
        email,
        password,
      });
      setFeedback(`Xin chào ${account.email}`);
      onSuccess(account);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Đăng nhập thất bại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.screen}>
      <GradientHeader label="Đăng nhập" />
      <View style={styles.formContainer}>
        <RoundedInput
          icon={<Ionicons name="mail" size={20} color={palette.blueDark} />}
          placeholder="Email"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />
        <RoundedInput
          icon={
            <MaterialCommunityIcons
              name="lock"
              size={20}
              color={palette.blueDark}
            />
          }
          placeholder="Mật khẩu"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />
        {feedback && <Text style={styles.feedbackText}>{feedback}</Text>}
        <PrimaryButton
          label="Đăng nhập"
          onPress={handleLogin}
          loading={loading}
          disabled={loading}
        />
        <View style={styles.bottomRow}>
          <Text style={styles.bottomText}>Chưa có tài khoản?</Text>
          <Pressable hitSlop={10} onPress={onRegister}>
            <Text style={styles.bottomLink}>Đăng ký</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

type RegisterScreenProps = {
  onBack: () => void;
  onSuccess: () => void;
};

const RegisterScreen = ({ onBack, onSuccess }: RegisterScreenProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!email || !password || !confirm) {
      setFeedback('Vui lòng nhập đầy đủ thông tin.');
      return;
    }
    if (password !== confirm) {
      setFeedback('Mật khẩu xác nhận không khớp.');
      return;
    }

    try {
      setFeedback(null);
      setLoading(true);
      await postJson<AccountResponse, RegisterRequest>('register', {
        email,
        password,
        confirmPassword: confirm,
      });
      setFeedback('Đăng ký thành công, hãy đăng nhập.');
      setTimeout(() => {
        onSuccess();
        onBack();
      }, 800);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Đăng ký thất bại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.screen}>
      <GradientHeader label="Đăng ký" onBack={onBack} />
      <View style={styles.formContainer}>
        <RoundedInput
          icon={<Ionicons name="mail" size={20} color={palette.blueDark} />}
          placeholder="Email"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />
        <RoundedInput
          icon={
            <MaterialCommunityIcons
              name="lock"
              size={20}
              color={palette.blueDark}
            />
          }
          placeholder="Mật khẩu"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />
        <RoundedInput
          icon={
            <MaterialCommunityIcons
              name="lock-check"
              size={20}
              color={palette.blueDark}
            />
          }
          placeholder="Xác nhận mật khẩu"
          secureTextEntry
          value={confirm}
          onChangeText={setConfirm}
        />
        {feedback && <Text style={styles.feedbackText}>{feedback}</Text>}
        <PrimaryButton
          label="Đăng ký"
          onPress={handleRegister}
          loading={loading}
          disabled={loading}
        />
      </View>
    </View>
  );
};

type GradientHeaderProps = {
  label: string;
  onBack?: () => void;
};

const GradientHeader = ({ label, onBack }: GradientHeaderProps) => {
  return (
    <View style={styles.headerWrapper}>
      <LinearGradient
        colors={[palette.blueMid, palette.blueLight]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.headerGradient}
      />
      {onBack && (
        <Pressable onPress={onBack} hitSlop={10} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color={palette.white} />
        </Pressable>
      )}
      <Text style={styles.headerLabel}>{label}</Text>
    </View>
  );
};

type RoundedInputProps = {
  icon: ReactNode;
  placeholder: string;
  value: string;
  onChangeText: (value: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
};

const RoundedInput = ({
  icon,
  placeholder,
  value,
  onChangeText,
  secureTextEntry,
  keyboardType = 'default',
  autoCapitalize = 'none',
}: RoundedInputProps) => (
  <View style={styles.inputWrapper}>
    <View style={styles.inputIcon}>{icon}</View>
    <TextInput
      style={styles.input}
      placeholder={placeholder}
      placeholderTextColor="#9c9c9c"
      value={value}
      onChangeText={onChangeText}
      secureTextEntry={secureTextEntry}
      keyboardType={keyboardType}
      autoCapitalize={autoCapitalize}
    />
  </View>
);

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
};

const PrimaryButton = ({
  label,
  onPress,
  loading,
  disabled,
}: PrimaryButtonProps) => (
  <Pressable
    style={[styles.primaryButton, disabled && styles.buttonDisabled]}
    onPress={onPress}
    disabled={disabled}
  >
    {loading ? (
      <ActivityIndicator color={palette.white} />
    ) : (
      <Text style={styles.primaryButtonText}>{label}</Text>
    )}
  </Pressable>
);

type LoginRequest = {
  email: string;
  password: string;
};

type RegisterRequest = {
  email: string;
  password: string;
  confirmPassword: string;
};

type HomeScreenProps = {
  account: AccountResponse;
  onLogout: () => void;
};

const HomeScreen = ({ account, onLogout }: HomeScreenProps) => {
  return (
    <View style={styles.screen}>
      <GradientHeader label="Trang chủ" />
      <View style={styles.homeContainer}>
        <Text style={styles.welcomeHint}>Chào mừng bạn quay lại!</Text>
        <Text style={styles.homeEmail}>{account.email}</Text>
        <PrimaryButton label="Đăng xuất" onPress={onLogout} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.gray,
  },
  wrapper: {
    flex: 1,
  },
  screen: {
    flex: 1,
  },
  headerWrapper: {
    height: 260,
    justifyContent: 'flex-end',
  },
  headerGradient: {
    ...StyleSheet.absoluteFillObject,
    borderBottomLeftRadius: 100,
  },
  backButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 24,
  },
  headerLabel: {
    alignSelf: 'flex-end',
    marginRight: 30,
    marginBottom: 20,
    fontSize: 24,
    color: palette.white,
    fontWeight: '600',
  },
  formContainer: {
    marginHorizontal: 30,
    paddingTop: 40,
    gap: 16,
  },
  homeContainer: {
    margin: 30,
    padding: 24,
    borderRadius: 20,
    backgroundColor: palette.white,
    gap: 16,
    shadowColor: palette.black,
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  welcomeHint: {
    fontSize: 18,
    color: palette.black,
  },
  homeEmail: {
    fontSize: 20,
    color: palette.blueDark,
    fontWeight: '600',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: INPUT_HEIGHT,
    borderRadius: 25,
    backgroundColor: palette.white,
    paddingHorizontal: 16,
    shadowColor: palette.black,
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: palette.black,
  },
  forgotRow: {
    alignSelf: 'flex-end',
    paddingVertical: 4,
  },
  forgotText: {
    color: palette.black,
    fontSize: 16,
  },
  primaryButton: {
    height: INPUT_HEIGHT,
    borderRadius: 25,
    backgroundColor: palette.blueMid,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
    shadowColor: palette.black,
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  primaryButtonText: {
    color: palette.white,
    fontSize: 18,
    fontWeight: '600',
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  bottomText: {
    color: palette.black,
    fontSize: 14,
  },
  bottomLink: {
    color: palette.blueMid,
    marginLeft: 6,
    fontSize: 14,
    fontWeight: '700',
  },
  feedbackText: {
    color: palette.blueDark,
    marginTop: -8,
  },
});
