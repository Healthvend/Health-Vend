/**
 * Supabase Client Configuration
 * Initialize connection to Supabase backend
 */

// Load config
const CONFIG = (() => {
  try {
    return window.APP_CONFIG || {
      supabase: {
        url: localStorage.getItem('SUPABASE_URL') || 'https://your-project.supabase.co',
        anonKey: localStorage.getItem('SUPABASE_ANON_KEY') || 'your-anon-key'
      }
    };
  } catch (e) {
    console.warn('Config not available, using defaults');
    return { supabase: { url: '', anonKey: '' } };
  }
})();

// Initialize Supabase client
const supabaseClient = (() => {
  if (!CONFIG.supabase.url || !CONFIG.supabase.anonKey) {
    console.warn('⚠️ Supabase credentials not configured. Add them to config.json');
    return null;
  }

  // Assuming supabase-js library is loaded via CDN
  if (typeof window.supabase === 'undefined') {
    console.error('❌ Supabase library not loaded. Add to HTML: <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>');
    return null;
  }

  return window.supabase.createClient(CONFIG.supabase.url, CONFIG.supabase.anonKey);
})();

// API Service Layer
const API = {
  // Authentication
  auth: {
    login: async (email, password) => {
      try {
        const { data, error } = await supabaseClient.auth.signInWithPassword({
          email,
          password
        });
        if (error) throw error;
        return { success: true, data };
      } catch (error) {
        console.error('Login failed:', error);
        return { success: false, error: error.message };
      }
    },

    logout: async () => {
      try {
        const { error } = await supabaseClient.auth.signOut();
        if (error) throw error;
        return { success: true };
      } catch (error) {
        console.error('Logout failed:', error);
        return { success: false, error: error.message };
      }
    },

    getCurrentUser: async () => {
      try {
        const { data: { user }, error } = await supabaseClient.auth.getUser();
        if (error) throw error;
        return { success: true, user };
      } catch (error) {
        return { success: false, error: error.message };
      }
    }
  },

  // Products
  products: {
    getAll: async () => {
      try {
        const { data, error } = await supabaseClient
          .from('products')
          .select('*');
        if (error) throw error;
        return { success: true, data };
      } catch (error) {
        console.error('Failed to fetch products:', error);
        return { success: false, error: error.message };
      }
    },

    getById: async (id) => {
      try {
        const { data, error } = await supabaseClient
          .from('products')
          .select('*')
          .eq('id', id)
          .single();
        if (error) throw error;
        return { success: true, data };
      } catch (error) {
        return { success: false, error: error.message };
      }
    },

    create: async (product) => {
      try {
        const { data, error } = await supabaseClient
          .from('products')
          .insert([product])
          .select();
        if (error) throw error;
        return { success: true, data };
      } catch (error) {
        return { success: false, error: error.message };
      }
    },

    update: async (id, updates) => {
      try {
        const { data, error } = await supabaseClient
          .from('products')
          .update(updates)
          .eq('id', id)
          .select();
        if (error) throw error;
        return { success: true, data };
      } catch (error) {
        return { success: false, error: error.message };
      }
    }
  },

  // Inventory
  inventory: {
    getStatus: async () => {
      try {
        const { data, error } = await supabaseClient
          .from('inventory')
          .select('*');
        if (error) throw error;
        return { success: true, data };
      } catch (error) {
        return { success: false, error: error.message };
      }
    },

    updateStock: async (productId, quantity) => {
      try {
        const { data, error } = await supabaseClient
          .from('inventory')
          .update({ quantity, updated_at: new Date().toISOString() })
          .eq('product_id', productId)
          .select();
        if (error) throw error;
        return { success: true, data };
      } catch (error) {
        return { success: false, error: error.message };
      }
    }
  },

  // Transactions
  transactions: {
    getAll: async (filters = {}) => {
      try {
        let query = supabaseClient
          .from('transactions')
          .select('*');

        if (filters.userId) {
          query = query.eq('user_id', filters.userId);
        }
        if (filters.startDate) {
          query = query.gte('created_at', filters.startDate);
        }
        if (filters.endDate) {
          query = query.lte('created_at', filters.endDate);
        }

        const { data, error } = await query.order('created_at', { ascending: false });
        if (error) throw error;
        return { success: true, data };
      } catch (error) {
        return { success: false, error: error.message };
      }
    },

    create: async (transaction) => {
      try {
        const { data, error } = await supabaseClient
          .from('transactions')
          .insert([transaction])
          .select();
        if (error) throw error;
        return { success: true, data };
      } catch (error) {
        return { success: false, error: error.message };
      }
    }
  },

  // Users/Profiles
  users: {
    getProfile: async (userId) => {
      try {
        const { data, error } = await supabaseClient
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .single();
        if (error) throw error;
        return { success: true, data };
      } catch (error) {
        return { success: false, error: error.message };
      }
    },

    updateProfile: async (userId, updates) => {
      try {
        const { data, error } = await supabaseClient
          .from('profiles')
          .update(updates)
          .eq('id', userId)
          .select();
        if (error) throw error;
        return { success: true, data };
      } catch (error) {
        return { success: false, error: error.message };
      }
    }
  }
};

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { API, supabaseClient, CONFIG };
}
