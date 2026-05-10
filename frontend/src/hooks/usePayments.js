import { useState, useCallback, useEffect } from 'react';
import supabase from '@/lib/supabase';
import { useAuth } from './useAuth';

export function usePayments() {
  const { user } = useAuth();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchPayments = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    
    // Try contributions table first, fall back to payments
    let result = await supabase.from('contributions').select('*');
    if (result.error) {
      result = await supabase.from('payments').select('*');
    }
    
    if (!result.error && result.data) {
      setPayments(result.data);
    } else if (result.error) {
      setError(result.error.message);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  // Realtime subscription
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('payments-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'contributions' }, () => {
        fetchPayments();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'payments' }, () => {
        fetchPayments();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user, fetchPayments]);

  const getUserPayments = useCallback(() => {
    if (!user) return [];
    return payments.filter(p => p.user_id === user.id);
  }, [payments, user]);

  const getGroupPayments = useCallback((groupId) => {
    return payments.filter(p => p.group_id === groupId);
  }, [payments]);

  const markAsPaid = useCallback(async (paymentId) => {
    setLoading(true);
    setError(null);
    
    // Try contributions first, then payments
    let result = await supabase
      .from('contributions')
      .update({ status: 'paid', paid_at: new Date().toISOString() })
      .eq('id', paymentId);

    if (result.error) {
      result = await supabase
        .from('payments')
        .update({ status: 'paid', paid_date: new Date().toISOString().split('T')[0] })
        .eq('id', paymentId);
    }
      
    if (!result.error) {
      await fetchPayments();
    } else {
      setError(result.error.message);
    }
    setLoading(false);
  }, [fetchPayments]);

  const getPaymentsByStatus = useCallback((status) => {
    if (!user) return [];
    return payments.filter(p => p.user_id === user.id && p.status === status);
  }, [payments, user]);

  return { payments, loading, error, fetchPayments, getUserPayments, getGroupPayments, markAsPaid, getPaymentsByStatus };
}
