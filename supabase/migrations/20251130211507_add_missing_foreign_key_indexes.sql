/*
  # Add Missing Foreign Key Indexes

  1. Purpose
    - Add indexes for all foreign keys that don't have covering indexes
    - This improves query performance significantly, especially for JOIN operations
    - Prevents full table scans when querying related data
  
  2. Security Impact
    - Performance optimization reduces resource usage
    - Faster queries prevent potential DoS from slow queries
    - No security policy changes
  
  3. Indexes Added
    - bookings: service_id
    - cart_items: product_id
    - chat_messages: sender_id
    - chat_rooms: created_by
    - live_viewers: user_id
    - order_items: product_id
    - post_comments: author_id
    - purchased_digital_products: digital_product_id, order_item_id
    - reel_comments: user_id
    - reel_likes: user_id
    - reviews: user_id
    - seller_reviews: buyer_id, service_id
    - sos_notifications: contact_id
    - story_views: viewer_id
    - video_calls: initiated_by
    - video_signals: user_id
    - workshop_reviews: user_id
*/

-- Bookings
CREATE INDEX IF NOT EXISTS idx_bookings_service_id 
  ON bookings(service_id);

-- Cart Items
CREATE INDEX IF NOT EXISTS idx_cart_items_product_id 
  ON cart_items(product_id);

-- Chat Messages
CREATE INDEX IF NOT EXISTS idx_chat_messages_sender_id 
  ON chat_messages(sender_id);

-- Chat Rooms
CREATE INDEX IF NOT EXISTS idx_chat_rooms_created_by 
  ON chat_rooms(created_by);

-- Live Viewers
CREATE INDEX IF NOT EXISTS idx_live_viewers_user_id 
  ON live_viewers(user_id);

-- Order Items
CREATE INDEX IF NOT EXISTS idx_order_items_product_id 
  ON order_items(product_id);

-- Post Comments
CREATE INDEX IF NOT EXISTS idx_post_comments_author_id 
  ON post_comments(author_id);

-- Purchased Digital Products
CREATE INDEX IF NOT EXISTS idx_purchased_digital_products_digital_product_id 
  ON purchased_digital_products(digital_product_id);

CREATE INDEX IF NOT EXISTS idx_purchased_digital_products_order_item_id 
  ON purchased_digital_products(order_item_id);

-- Reel Comments
CREATE INDEX IF NOT EXISTS idx_reel_comments_user_id 
  ON reel_comments(user_id);

-- Reel Likes
CREATE INDEX IF NOT EXISTS idx_reel_likes_user_id 
  ON reel_likes(user_id);

-- Reviews
CREATE INDEX IF NOT EXISTS idx_reviews_user_id 
  ON reviews(user_id);

-- Seller Reviews
CREATE INDEX IF NOT EXISTS idx_seller_reviews_buyer_id 
  ON seller_reviews(buyer_id);

CREATE INDEX IF NOT EXISTS idx_seller_reviews_service_id 
  ON seller_reviews(service_id);

-- SOS Notifications
CREATE INDEX IF NOT EXISTS idx_sos_notifications_contact_id 
  ON sos_notifications(contact_id);

-- Story Views
CREATE INDEX IF NOT EXISTS idx_story_views_viewer_id 
  ON story_views(viewer_id);

-- Video Calls
CREATE INDEX IF NOT EXISTS idx_video_calls_initiated_by 
  ON video_calls(initiated_by);

-- Video Signals
CREATE INDEX IF NOT EXISTS idx_video_signals_user_id 
  ON video_signals(user_id);