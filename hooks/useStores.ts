import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { Store, Product } from '@/types';

export function useStores() {
  const [stores, setStores] = useState<Store[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchStores = useCallback(async (category?: string, search?: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      let query = supabase.from('stores').select('*').eq('is_open', true);
      
      if (category) {
        query = query.eq('category', category);
      }
      
      if (search) {
        query = query.ilike('name', `%${search}%`);
      }
      
      const { data, error } = await query.order('rating', { ascending: false });
      
      if (error) throw error;
      setStores(data as Store[] || []);
    } catch (err) {
      setError(err as Error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getStoreById = useCallback(async (storeId: string) => {
    const { data, error } = await supabase
      .from('stores')
      .select('*')
      .eq('id', storeId)
      .single();
      
    if (error) return null;
    return data as Store;
  }, []);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  return { stores, isLoading, error, fetchStores, getStoreById };
}

export function useStore(storeId: string | undefined) {
  const [store, setStore] = useState<Store | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchStore = useCallback(async () => {
    if (!storeId) return;
    
    setIsLoading(true);
    
    try {
      // Fetch store details
      const { data: storeData } = await supabase
        .from('stores')
        .select('*')
        .eq('id', storeId)
        .single();
        
      if (storeData) {
        setStore(storeData as Store);
      }
      
      // Fetch products (REMOVED strict filters so everything shows up!)
      const { data: productsData, error: productError } = await supabase
        .from('products')
        .select('*')
        .eq('store_id', storeId);
        
      if (productError) {
        console.error("Supabase Error fetching products:", productError);
      }
        
      if (productsData) {
        // Safety Net: Ensure all products have a category and price so the UI doesn't break
        const safeProducts = productsData.map(p => ({
          ...p,
          category: p.category || 'Menu', // Defaults to 'Menu' if blank in database
          price: Number(p.price) || 0     // Ensures price is always a valid number
        }));

        setProducts(safeProducts as Product[]);
        
        // Extract unique categories
        const uniqueCategories = [...new Set(safeProducts.map(p => p.category))];
        setCategories(uniqueCategories);
      }
    } finally {
      setIsLoading(false);
    }
  }, [storeId]);

  useEffect(() => {
    fetchStore();
  }, [fetchStore]);

  return { store, products, categories, isLoading, refetch: fetchStore };
}

export function useProduct(productId: string | undefined) {
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchProduct = useCallback(async () => {
    if (!productId) return;
    
    setIsLoading(true);
    const { data } = await supabase
      .from('products')
      .select('*')
      .eq('id', productId)
      .single();
      
    if (data) {
      setProduct(data as Product);
    }
    setIsLoading(false);
  }, [productId]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  return { product, isLoading, refetch: fetchProduct };
}