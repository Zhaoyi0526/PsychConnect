// Utility functions for authentication that work independently of auth context

// Cache for authentication data to prevent excessive API calls
let authCache: {
  userData: any | null;
  timestamp: number;
} | null = null;

const AUTH_CACHE_DURATION = 30000; // 30 seconds cache duration

// Check if user is authenticated via direct API call with caching
export const checkAuthentication = async (): Promise<any> => {
  // Return cached auth data if it's still valid
  const now = Date.now();
  if (authCache && (now - authCache.timestamp) < AUTH_CACHE_DURATION) {
    return authCache.userData;
  }
  
  try {
    const response = await fetch('/api/user', {
      credentials: 'include',
      cache: 'no-cache', // Always check server state
    });
    
    if (!response.ok) {
      // Not authenticated - update cache
      authCache = {
        userData: null,
        timestamp: now
      };
      return null;
    }
    
    const userData = await response.json();
    
    // Update cache
    authCache = {
      userData,
      timestamp: now
    };
    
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
      credentials: 'include',
    });
    
    if (!response.ok) {
      throw new Error('Login failed');
    }
    
    const userData = await response.json();
    
    // Update auth cache
    authCache = {
      userData,
      timestamp: Date.now()
    };
    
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
      credentials: 'include',
    });
    
    if (!response.ok) {
      throw new Error('Registration failed');
    }
    
    const newUser = await response.json();
    
    // Update auth cache
    authCache = {
      userData: newUser,
      timestamp: Date.now()
    };
    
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
      credentials: 'include',
    });
    
    if (!response.ok) {
      throw new Error('Logout failed');
    }
    
    // Clear auth cache
    authCache = {
      userData: null,
      timestamp: Date.now()
    };
    
  } catch (error) {
    console.error('Error logging out:', error);
    throw error;
  }
};