// Utility functions for authentication that work independently of auth context

// Check if user is authenticated via direct API call
export const checkAuthentication = async (): Promise<any> => {
  try {
    const response = await fetch('/api/user');
    if (!response.ok) {
      // Not authenticated
      return null;
    }
    const userData = await response.json();
    return userData;
  } catch (error) {
    console.error('Error checking authentication:', error);
    return null;
  }
};

// Login user via direct API call
export const loginUser = async (credentials: { username: string; password: string }): Promise<any> => {
  try {
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });
    
    if (!response.ok) {
      throw new Error('Login failed');
    }
    
    const userData = await response.json();
    return userData;
  } catch (error) {
    console.error('Error logging in:', error);
    throw error;
  }
};

// Register user via direct API call
export const registerUser = async (userData: any): Promise<any> => {
  try {
    const response = await fetch('/api/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });
    
    if (!response.ok) {
      throw new Error('Registration failed');
    }
    
    const newUser = await response.json();
    return newUser;
  } catch (error) {
    console.error('Error registering:', error);
    throw error;
  }
};

// Logout user via direct API call
export const logoutUser = async (): Promise<void> => {
  try {
    const response = await fetch('/api/logout', {
      method: 'POST',
    });
    
    if (!response.ok) {
      throw new Error('Logout failed');
    }
  } catch (error) {
    console.error('Error logging out:', error);
    throw error;
  }
};