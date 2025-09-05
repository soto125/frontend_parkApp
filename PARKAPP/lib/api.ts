// API service for ParkApp - Real backend integration
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8082/api';

// Types for API responses
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

// Generic API client
class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    console.log('🌐 API Request:', { url, options });
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...options.headers,
      },
      mode: 'cors',
      credentials: 'omit', // Cambiar a 'omit' para evitar problemas con CORS
      ...options,
    };

    try {
      console.log('🌐 Making fetch request...');
      const response = await fetch(url, config);
      console.log('🌐 API Response Status:', response.status, response.statusText);
      console.log('🌐 Response headers:', Object.fromEntries(response.headers.entries()));
      
      if (!response.ok) {
        let errorText = ''
        try {
          // Try parse JSON error
          const maybeJson = await response.text()
          errorText = maybeJson
          try {
            const parsed = JSON.parse(maybeJson)
            errorText = parsed.message || parsed.error || JSON.stringify(parsed)
          } catch {}
        } catch {}
        // Reduce noise for expected 404s when calling optional features like favorites
        const isFavoritesEndpoint = endpoint.startsWith('/favorites')
        if (response.status === 404 && isFavoritesEndpoint) {
          console.warn('⚠️ API 404 (optional feature):', endpoint)
        } else {
          console.error('🚨 API Error Response:', errorText)
        }
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }

      const data = await response.json();
      console.log('🌐 API Response Data:', data);
      return data;
    } catch (error) {
      console.error(`🚨 API request failed for ${endpoint}:`, error);
      
      // Detectar específicamente errores de conectividad
      if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
        console.error('🚨 Connectivity issue detected. Backend might be down or CORS issue.');
        throw new Error('No se puede conectar al servidor. Verifica que el backend esté corriendo en puerto 8082.');
      }
      
      throw error;
    }
  }

  // GET request
  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  // POST request
  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  // PUT request
  async put<T>(endpoint: string, data: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // DELETE request
  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

// Create API client instance
const apiClient = new ApiClient(API_BASE_URL);

// Health check
export const healthApi = {
  check: () => apiClient.get<{
    database: string;
    application: string;
    profiles: string[];
    version: string;
    status: string;
    timestamp: number;
  }>('/health'),
};

// Authentication API
export const authApi = {
  register: (userData: {
    name: string;
    email: string;
    phone: string;
    password: string;
    userType: 'USER' | 'OWNER' | 'ADMIN';
  }) => apiClient.post<{success: boolean; message: string; user: BackendUserDto}>('/auth/register', userData),
  login: (email: string, password: string) => 
    apiClient.post<{success: boolean; message: string; user: BackendUserDto}>('/auth/login', { email, password }),
};

// Users API
export const usersApi = {
  getAll: () => apiClient.get<UserDto[]>('/users'),
  getById: (id: string) => apiClient.get<UserDto>(`/users/${id}`),
  create: (user: Partial<UserDto>) => apiClient.post<UserDto>('/users', user),
  update: (id: string, user: Partial<UserDto>) => apiClient.put<UserDto>(`/users/${id}`, user),
  delete: (id: string) => apiClient.delete<void>(`/users/${id}`),
  getByEmail: (email: string) => apiClient.get<UserDto>(`/users/email/${email}`),
  // Deprecated: Use authApi.login instead
  authenticate: (email: string, password: string) => 
    apiClient.post<UserDto>('/users/authenticate', { email, password }),
};

// Parkings API
export const parkingsApi = {
  getAll: () => apiClient.get<ParkingDto[]>('/parkings'),
  getById: (id: string) => apiClient.get<ParkingDto>(`/parkings/${id}`),
  create: (parking: Partial<ParkingDto>) => apiClient.post<ParkingDto>('/parkings', parking),
  // Backend-compatible creation requiring ownerId as query param
  createForOwner: (parking: ParkingCreatePayload, ownerId: string) =>
    apiClient.post<any>(`/parkings?ownerId=${ownerId}`, parking),
  update: (id: string, parking: Partial<ParkingDto>) => apiClient.put<ParkingDto>(`/parkings/${id}`, parking),
  delete: (id: string) => apiClient.delete<void>(`/parkings/${id}`),
  getByOwner: (ownerId: string) => apiClient.get<ParkingDto[]>(`/parkings/owner/${ownerId}`),
  search: (lat: number, lng: number, radius: number) => 
    apiClient.get<ParkingDto[]>(`/parkings/search?lat=${lat}&lng=${lng}&radius=${radius}`),
};

// Reservations API
export const reservationsApi = {
  getAll: () => apiClient.get<ReservationDto[]>('/reservations'),
  getById: (id: string) => apiClient.get<ReservationDto>(`/reservations/${id}`),
  create: (reservation: Partial<ReservationDto>) => apiClient.post<ReservationDto>('/reservations', reservation),
  update: (id: string, reservation: Partial<ReservationDto>) => apiClient.put<ReservationDto>(`/reservations/${id}`, reservation),
  delete: (id: string) => apiClient.delete<void>(`/reservations/${id}`),
  getByUser: (userId: string) => apiClient.get<ReservationDto[]>(`/reservations/user/${userId}`),
  getByParking: (parkingId: string) => apiClient.get<ReservationDto[]>(`/reservations/parking/${parkingId}`),
  checkAvailability: (parkingId: string, startTime: string, endTime: string) =>
    apiClient.get<boolean>(`/reservations/check-availability?parkingId=${parkingId}&startTime=${startTime}&endTime=${endTime}`),
};

// Reviews API
export const reviewsApi = {
  getAll: () => apiClient.get<ReviewDto[]>('/reviews'),
  getById: (id: string) => apiClient.get<ReviewDto>(`/reviews/${id}`),
  create: (review: Partial<ReviewDto>) => apiClient.post<ReviewDto>('/reviews', review),
  update: (id: string, review: Partial<ReviewDto>) => apiClient.put<ReviewDto>(`/reviews/${id}`, review),
  delete: (id: string) => apiClient.delete<void>(`/reviews/${id}`),
  getByUser: (userId: string) => apiClient.get<ReviewDto[]>(`/reviews/user/${userId}`),
  getByParking: (parkingId: string) => apiClient.get<ReviewDto[]>(`/reviews/parking/${parkingId}`),
};

// Notifications API
export const notificationsApi = {
  getAll: () => apiClient.get<NotificationDto[]>('/notifications'),
  getById: (id: string) => apiClient.get<NotificationDto>(`/notifications/${id}`),
  create: (notification: Partial<NotificationDto>) => apiClient.post<NotificationDto>('/notifications', notification),
  update: (id: string, notification: Partial<NotificationDto>) => apiClient.put<NotificationDto>(`/notifications/${id}`, notification),
  delete: (id: string) => apiClient.delete<void>(`/notifications/${id}`),
  getByUser: (userId: string) => apiClient.get<NotificationDto[]>(`/notifications/user/${userId}`),
  markAsRead: (id: string) => apiClient.put<NotificationDto>(`/notifications/${id}/read`, {}),
  getUnread: (userId: string) => apiClient.get<NotificationDto[]>(`/notifications/user/${userId}/unread`),
};

// DTO interfaces matching backend
export interface UserDto {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  role: 'USER' | 'OWNER' | 'ADMIN';
  profileImageUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Favorites API
export const favoritesApi = {
  getByUser: (userId: string) => apiClient.get<any[]>(`/favorites/user/${userId}`),
  countByUser: (userId: string) => apiClient.get<number>(`/favorites/user/${userId}/count`),
  isFavorite: (userId: string, parkingId: string) => apiClient.get<{favorite: boolean}>(`/favorites/user/${userId}/parking/${parkingId}`),
  add: (userId: string, parkingId: string) => apiClient.post<any>(`/favorites?userId=${userId}&parkingId=${parkingId}`),
  remove: (userId: string, parkingId: string) => apiClient.delete<void>(`/favorites?userId=${userId}&parkingId=${parkingId}`),
}

// Backend response interfaces
export interface BackendUserDto {
  id: string;
  name: string;
  email: string;
  phone: string;
  userType: 'USER' | 'OWNER' | 'ADMIN';
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ParkingDto {
  id: string;
  name: string;
  description: string;
  address: string;
  latitude: number;
  longitude: number;
  hourlyRate: number;
  totalSpaces: number;
  availableSpaces: number;
  imageUrl?: string;
  isActive: boolean;
  ownerId: string;
  ownerName: string;
  features: string[];
  averageRating: number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
}

// Payload used to create a parking in the backend API (matches backend DTO fields)
export interface ParkingCreatePayload {
  name: string;
  description?: string;
  address: string;
  latitude: number; // BigDecimal in backend
  longitude: number; // BigDecimal in backend
  // Optional: if provided, backend will map this to fixed coordinates
  locationName?: string;
  pricePerHour: number; // BigDecimal in backend
  totalSpaces: number;
  openingTime: string; // HH:mm or HH:mm:ss (LocalTime in backend)
  closingTime: string; // HH:mm or HH:mm:ss (LocalTime in backend)
  imageUrl?: string;
  features?: string[];
}

export interface ReservationDto {
  id: string;
  userId: string;
  userName: string;
  parkingId: string;
  parkingName: string;
  startTime: string;
  endTime: string;
  totalAmount: number;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
  createdAt: string;
  updatedAt: string;
}

export interface ReviewDto {
  id: string;
  userId: string;
  userName: string;
  parkingId: string;
  parkingName: string;
  rating: number;
  comment?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationDto {
  id: string;
  userId: string;
  userName: string;
  type: 'RESERVATION_CONFIRMED' | 'RESERVATION_CANCELLED' | 'PAYMENT_COMPLETED' | 'REVIEW_RECEIVED' | 'SYSTEM_MESSAGE';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

export default apiClient;
