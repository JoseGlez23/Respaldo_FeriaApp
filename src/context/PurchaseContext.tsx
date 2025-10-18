import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface Ticket {
  id: string;
  eventId: string;
  eventName: string;
  eventDate: string;
  eventTime: string;
  zone: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  purchaseDate: string;
  qrCode?: string;
  status: 'active' | 'used' | 'cancelled';
}

interface PurchaseContextType {
  purchases: Ticket[];
  addPurchase: (ticket: Omit<Ticket, 'id' | 'purchaseDate' | 'status'>) => void;
  getPurchases: () => Ticket[];
  clearPurchases: () => void;
}

const PurchaseContext = createContext<PurchaseContextType | undefined>(undefined);

interface PurchaseProviderProps {
  children: ReactNode;
}

export const PurchaseProvider: React.FC<PurchaseProviderProps> = ({ children }) => {
  const [purchases, setPurchases] = useState<Ticket[]>([
    // Datos de prueba
    {
      id: '1',
      eventId: 'event1',
      eventName: 'Concierto de Rock',
      eventDate: '2024-12-15',
      eventTime: '20:00',
      zone: 'VIP',
      quantity: 2,
      unitPrice: 500,
      totalPrice: 1000,
      purchaseDate: '2024-12-01',
      status: 'active'
    },
    {
      id: '2',
      eventId: 'event2',
      eventName: 'Festival de Jazz',
      eventDate: '2024-12-20',
      eventTime: '19:30',
      zone: 'General',
      quantity: 1,
      unitPrice: 300,
      totalPrice: 300,
      purchaseDate: '2024-11-28',
      status: 'used'
    },
    {
      id: '3',
      eventId: 'event3',
      eventName: 'Obra de Teatro',
      eventDate: '2024-12-25',
      eventTime: '18:00',
      zone: 'Platea',
      quantity: 4,
      unitPrice: 200,
      totalPrice: 800,
      purchaseDate: '2024-11-25',
      status: 'active'
    }
  ]);

  const addPurchase = (ticketData: Omit<Ticket, 'id' | 'purchaseDate' | 'status'>) => {
    const newTicket: Ticket = {
      ...ticketData,
      id: Math.random().toString(36).substr(2, 9),
      purchaseDate: new Date().toISOString().split('T')[0],
      status: 'active'
    };
    
    setPurchases(prev => [newTicket, ...prev]);
  };

  const getPurchases = () => {
    return purchases;
  };

  const clearPurchases = () => {
    setPurchases([]);
  };

  return (
    <PurchaseContext.Provider value={{
      purchases,
      addPurchase,
      getPurchases,
      clearPurchases
    }}>
      {children}
    </PurchaseContext.Provider>
  );
};

export const usePurchases = () => {
  const context = useContext(PurchaseContext);
  if (context === undefined) {
    throw new Error('usePurchases must be used within a PurchaseProvider');
  }
  return context;
};