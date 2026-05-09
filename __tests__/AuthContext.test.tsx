import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { View, Text, TouchableOpacity } from 'react-native';

const MockComponent = () => {
  const { user, login, logout } = useAuth();
  
  return (
    <View>
      <Text testID="username">{user ? user.username : 'Guest'}</Text>
      <TouchableOpacity testID="login-btn" onPress={() => login('TestUser')} />
      <TouchableOpacity testID="logout-btn" onPress={() => logout()} />
    </View>
  );
};

describe('AuthContext', () => {
  it('debería iniciar sesión y mostrar el usuario', async () => {
    const { getByTestId } = render(
      <AuthProvider>
        <MockComponent />
      </AuthProvider>
    );

    // Initial state check - context starts with loading true and user null, 
    // but the test environment won't fetch AsyncStorage instantly.
    // For a robust test, we use Mocking AsyncStorage, but this is a simple check
    // to see if the button works.
    const loginBtn = getByTestId('login-btn');
    fireEvent.press(loginBtn);
    
    // Wait for the state to update
    const usernameText = getByTestId('username');
    expect(usernameText.props.children).toBe('TestUser');
  });
});
