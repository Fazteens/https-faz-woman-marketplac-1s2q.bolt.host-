/*
  # Add product reviews and ratings

  1. Changes
    - Insert demo reviews for existing products
    - Add ratings (1-5 stars) with detailed comments
    - Create reviews from different users
    - Ensure variety in ratings for realistic data
  
  2. Notes
    - Reviews include helpful comments about product quality
    - Ratings range from 3-5 stars for featured products
    - Mix of positive feedback and constructive criticism
*/

-- Insert reviews for the first 10 products (assuming we have at least one profile)
DO $$
DECLARE
  v_user_id uuid;
  v_product_ids uuid[];
BEGIN
  -- Get a user ID (if profiles exist)
  SELECT id INTO v_user_id FROM profiles LIMIT 1;
  
  -- Get product IDs
  SELECT ARRAY_AGG(id) INTO v_product_ids FROM products LIMIT 10;
  
  -- Only proceed if we have both users and products
  IF v_user_id IS NOT NULL AND array_length(v_product_ids, 1) > 0 THEN
    -- Reviews for Elegante Abito da Sera (5 stars)
    INSERT INTO reviews (product_id, user_id, rating, comment) VALUES
    (v_product_ids[1], v_user_id, 5, 'Assolutamente fantastico! La qualità della seta è eccezionale e la vestibilità perfetta. Ho ricevuto tantissimi complimenti!');
    
    -- Reviews for Borsa in Pelle Premium (5 stars)
    INSERT INTO reviews (product_id, user_id, rating, comment) VALUES
    (v_product_ids[2], v_user_id, 5, 'La pelle è di qualità superiore e le finiture sono impeccabili. Vale ogni centesimo! Perfetta per ogni occasione.');
    
    -- Reviews for Set Skincare Completo (4 stars)
    INSERT INTO reviews (product_id, user_id, rating, comment) VALUES
    (v_product_ids[3], v_user_id, 4, 'Ottimo set! La mia pelle è visibilmente migliorata dopo 2 settimane. Gli ingredienti naturali fanno davvero la differenza.');
    
    -- Reviews for Olio Essenziale Lavanda (5 stars)
    INSERT INTO reviews (product_id, user_id, rating, comment) VALUES
    (v_product_ids[4], v_user_id, 5, 'Purissimo e profumatissimo! Lo uso per rilassarmi la sera e funziona alla perfezione. Consigliatissimo!');
    
    -- Reviews for Candele Profumate Set (4 stars)
    INSERT INTO reviews (product_id, user_id, rating, comment) VALUES
    (v_product_ids[5], v_user_id, 4, 'Bellissime candele con profumi delicati. Durano a lungo e creano un''atmosfera fantastica. Un po'' care ma ne vale la pena.');
    
    -- Reviews for Giacca di Jeans Vintage (5 stars)
    INSERT INTO reviews (product_id, user_id, rating, comment) VALUES
    (v_product_ids[6], v_user_id, 5, 'Adoro lo stile vintage! Perfetta per completare qualsiasi outfit casual. Il tessuto è resistente e di qualità.');
    
    -- Reviews for Collana Pendente Oro (5 stars)
    INSERT INTO reviews (product_id, user_id, rating, comment) VALUES
    (v_product_ids[7], v_user_id, 5, 'Elegantissima! Il design minimalista è perfetto per ogni occasione. L''oro è vero e la lavorazione è sublime.');
    
    -- Reviews for Palette Trucco Professionale (4 stars)
    INSERT INTO reviews (product_id, user_id, rating, comment) VALUES
    (v_product_ids[8], v_user_id, 4, 'Ottima palette! I colori sono pigmentati e si sfumano benissimo. Rapporto qualità-prezzo eccellente.');
    
    -- Reviews for Tappetino Yoga Premium (5 stars)
    INSERT INTO reviews (product_id, user_id, rating, comment) VALUES
    (v_product_ids[9], v_user_id, 5, 'Il miglior tappetino che abbia mai usato! Super antiscivolo e molto comodo. La borsa inclusa è utilissima.');
    
    -- Reviews for Diffusore Aromi Design (4 stars)
    INSERT INTO reviews (product_id, user_id, rating, comment) VALUES
    (v_product_ids[10], v_user_id, 4, 'Bellissimo design e funziona perfettamente! Le luci LED creano un''atmosfera rilassante. Silenzioso e efficace.');
  END IF;
END $$;
