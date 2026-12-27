/* =========================================================
   감자 (Gamza) Supabase Client & Data API Layer
   ========================================================= */

(function (global) {
  'use strict';

  var SUPABASE_URL = 'https://ipydusjnyccameinttou.supabase.co';
  var SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_0NUvGE7dz6QlRrC_ywJLaA_3xYB3FGe';
  var STORAGE_BUCKET = 'product-images';

  if (!global.supabase || typeof global.supabase.createClient !== 'function') {
    console.error('[Gamza] @supabase/supabase-js CDN script must be loaded before js/supabase.js');
    return;
  }

  var client = global.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

  function sanitizeFilename(name) {
    return String(name || 'image')
      .toLowerCase()
      .replace(/[^a-z0-9.\-_]/g, '_')
      .slice(-60);
  }

  async function getSession() {
    var result = await client.auth.getSession();
    if (result.error) throw result.error;
    return result.data ? result.data.session : null;
  }

  async function signInAnonymously() {
    var result = await client.auth.signInAnonymously();
    if (result.error) throw result.error;
    return result.data;
  }

  async function signUpWithEmail(email, password, metadata) {
    var result = await client.auth.signUp({
      email: email,
      password: password,
      options: {
        data: metadata || {}
      }
    });
    if (result.error) throw result.error;
    return result.data;
  }

  async function signInWithEmail(email, password) {
    var result = await client.auth.signInWithPassword({
      email: email,
      password: password
    });
    if (result.error) throw result.error;
    return result.data;
  }

  async function isNicknameAvailable(nickname) {
    var result = await client
      .from('profiles')
      .select('id')
      .eq('nickname', nickname)
      .maybeSingle();

    if (result.error) throw result.error;
    return !result.data;
  }

  async function signOut() {
    var result = await client.auth.signOut();
    if (result.error) throw result.error;
  }

  function onAuthStateChange(callback) {
    return client.auth.onAuthStateChange(callback);
  }

  async function fetchProfile(userId) {
    var result = await client
      .from('profiles')
      .select('id, nickname, avatar_url, region, created_at, updated_at')
      .eq('id', userId)
      .maybeSingle();

    if (result.error) throw result.error;
    return result.data;
  }

  async function upsertProfile(profile) {
    var payload = {
      id: profile.id,
      nickname: profile.nickname,
      avatar_url: profile.avatar_url || 'assets/avatar-1.svg',
      region: profile.region
    };

    var result = await client
      .from('profiles')
      .upsert(payload, { onConflict: 'id' })
      .select('id, nickname, avatar_url, region, created_at, updated_at')
      .single();

    if (result.error) throw result.error;
    return result.data;
  }

  async function fetchProducts() {
    var result = await client
      .from('products')
      .select(
        'id, seller_id, title, category, price, status, location, image_url, description, created_at, updated_at, ' +
        'seller:profiles!products_seller_id_fkey(id, nickname, avatar_url, region)'
      )
      .order('created_at', { ascending: false });

    if (result.error) throw result.error;
    return result.data || [];
  }

  async function uploadProductImage(userId, file) {
    if (!file) return null;
    var extMatch = String(file.name || '').match(/\.([a-zA-Z0-9]+)$/);
    var ext = extMatch ? extMatch[1].toLowerCase() : 'png';
    var fileName = Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + sanitizeFilename(ext);
    var filePath = userId + '/' + fileName;

    var uploadResult = await client.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type || 'image/png'
      });

    if (uploadResult.error) throw uploadResult.error;

    var publicResult = client.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(filePath);

    return publicResult && publicResult.data ? publicResult.data.publicUrl : null;
  }

  async function createProduct(payload) {
    var result = await client
      .from('products')
      .insert({
        seller_id: payload.seller_id,
        title: payload.title,
        category: payload.category,
        price: payload.price,
        status: payload.status || '판매중',
        location: payload.location,
        image_url: payload.image_url || 'assets/item-default.svg',
        description: payload.description
      })
      .select(
        'id, seller_id, title, category, price, status, location, image_url, description, created_at, updated_at, ' +
        'seller:profiles!products_seller_id_fkey(id, nickname, avatar_url, region)'
      )
      .single();

    if (result.error) throw result.error;
    return result.data;
  }

  async function updateProduct(productId, payload) {
    var result = await client
      .from('products')
      .update({
        title: payload.title,
        category: payload.category,
        price: payload.price,
        status: payload.status || '판매중',
        location: payload.location,
        image_url: payload.image_url || 'assets/item-default.svg',
        description: payload.description,
        updated_at: new Date().toISOString()
      })
      .eq('id', productId)
      .select(
        'id, seller_id, title, category, price, status, location, image_url, description, created_at, updated_at, ' +
        'seller:profiles!products_seller_id_fkey(id, nickname, avatar_url, region)'
      )
      .single();

    if (result.error) throw result.error;
    return result.data;
  }

  async function updateProductStatus(productId, status) {
    var result = await client
      .from('products')
      .update({
        status: status,
        updated_at: new Date().toISOString()
      })
      .eq('id', productId)
      .select('id, status, updated_at')
      .single();

    if (result.error) throw result.error;
    return result.data;
  }

  async function deleteProduct(productId) {
    var result = await client
      .from('products')
      .delete()
      .eq('id', productId);

    if (result.error) throw result.error;
  }

  async function fetchFavorites(userId) {
    var result = await client
      .from('favorites')
      .select('product_id')
      .eq('user_id', userId);

    if (result.error) throw result.error;
    return (result.data || []).map(function (row) {
      return row.product_id;
    });
  }

  async function addFavorite(userId, productId) {
    var result = await client
      .from('favorites')
      .insert({ user_id: userId, product_id: productId });

    if (result.error && result.error.code !== '23505') {
      throw result.error;
    }
  }

  async function removeFavorite(userId, productId) {
    var result = await client
      .from('favorites')
      .delete()
      .eq('user_id', userId)
      .eq('product_id', productId);

    if (result.error) throw result.error;
  }

  async function fetchOrCreateChatRoom(productId, buyerId, sellerId) {
    var existing = await client
      .from('chat_rooms')
      .select(
        'id, product_id, buyer_id, seller_id, created_at, updated_at, ' +
        'product:products!chat_rooms_product_id_fkey(id, title, price, status, image_url), ' +
        'buyer:profiles!chat_rooms_buyer_id_fkey(id, nickname, avatar_url, region), ' +
        'seller:profiles!chat_rooms_seller_id_fkey(id, nickname, avatar_url, region)'
      )
      .eq('product_id', productId)
      .eq('buyer_id', buyerId)
      .maybeSingle();

    if (existing.error) throw existing.error;
    if (existing.data) return existing.data;

    var created = await client
      .from('chat_rooms')
      .insert({
        product_id: productId,
        buyer_id: buyerId,
        seller_id: sellerId
      })
      .select(
        'id, product_id, buyer_id, seller_id, created_at, updated_at, ' +
        'product:products!chat_rooms_product_id_fkey(id, title, price, status, image_url), ' +
        'buyer:profiles!chat_rooms_buyer_id_fkey(id, nickname, avatar_url, region), ' +
        'seller:profiles!chat_rooms_seller_id_fkey(id, nickname, avatar_url, region)'
      )
      .single();

    if (created.error) throw created.error;
    return created.data;
  }

  async function fetchMyChatRooms(userId) {
    var result = await client
      .from('chat_rooms')
      .select(
        'id, product_id, buyer_id, seller_id, created_at, updated_at, ' +
        'product:products!chat_rooms_product_id_fkey(id, title, price, status, image_url), ' +
        'buyer:profiles!chat_rooms_buyer_id_fkey(id, nickname, avatar_url, region), ' +
        'seller:profiles!chat_rooms_seller_id_fkey(id, nickname, avatar_url, region)'
      )
      .or('buyer_id.eq.' + userId + ',seller_id.eq.' + userId)
      .order('updated_at', { ascending: false });

    if (result.error) throw result.error;
    return result.data || [];
  }

  async function fetchChatMessages(roomId) {
    var result = await client
      .from('chat_messages')
      .select('id, room_id, sender_id, content, is_read, created_at')
      .eq('room_id', roomId)
      .order('created_at', { ascending: true });

    if (result.error) throw result.error;
    return result.data || [];
  }

  async function sendChatMessage(roomId, senderId, content) {
    var result = await client
      .from('chat_messages')
      .insert({
        room_id: roomId,
        sender_id: senderId,
        content: content
      })
      .select('id, room_id, sender_id, content, is_read, created_at')
      .single();

    if (result.error) throw result.error;
    return result.data;
  }

  async function markRoomMessagesRead(roomId, myUserId) {
    var result = await client
      .from('chat_messages')
      .update({ is_read: true })
      .eq('room_id', roomId)
      .neq('sender_id', myUserId)
      .eq('is_read', false);

    if (result.error) throw result.error;
  }

  function subscribeChatRoom(roomId, onInsert) {
    var channel = client
      .channel('gamza-chat-' + roomId)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: 'room_id=eq.' + roomId
        },
        function (payload) {
          if (payload && payload.new && typeof onInsert === 'function') {
            onInsert(payload.new);
          }
        }
      )
      .subscribe();

    return function unsubscribe() {
      client.removeChannel(channel);
    };
  }

  global.GamzaSupabase = {
    url: SUPABASE_URL,
    client: client,
    getSession: getSession,
    signInAnonymously: signInAnonymously,
    signUpWithEmail: signUpWithEmail,
    signInWithEmail: signInWithEmail,
    isNicknameAvailable: isNicknameAvailable,
    signOut: signOut,
    onAuthStateChange: onAuthStateChange,
    fetchProfile: fetchProfile,
    upsertProfile: upsertProfile,
    fetchProducts: fetchProducts,
    uploadProductImage: uploadProductImage,
    createProduct: createProduct,
    updateProduct: updateProduct,
    updateProductStatus: updateProductStatus,
    deleteProduct: deleteProduct,
    fetchFavorites: fetchFavorites,
    addFavorite: addFavorite,
    removeFavorite: removeFavorite,
    fetchOrCreateChatRoom: fetchOrCreateChatRoom,
    fetchMyChatRooms: fetchMyChatRooms,
    fetchChatMessages: fetchChatMessages,
    sendChatMessage: sendChatMessage,
    markRoomMessagesRead: markRoomMessagesRead,
    subscribeChatRoom: subscribeChatRoom
  };
})(window);
