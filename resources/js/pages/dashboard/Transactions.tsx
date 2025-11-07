import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

interface User {
    id: number;
    name: string;
}

interface Book {
    id: number;
    title: string;
}

interface CartItem {
    id: number;
    book: Book;
    quantity: number;
}

interface Cart {
    id: number;
    items: CartItem[];
}

interface Transaction {
    id: number;
    user: User;
    transaction_code: string;
    total_amount: number;
    status: 'pending' | 'accepted' | 'declined';
    created_at: string;
    cart: Cart;
}

export default function AdminTransactions() {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    useEffect(() => {
        fetchTransactions();
    }, []);

    const fetchTransactions = async () => {
        try {
            const response = await fetch('/api/admin/transactions');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            setTransactions(data);
        } catch (err: any) {
            console.error('Failed to fetch transactions:', err);
            setError('Failed to fetch transactions.');
        }
    };

    const handleStatusChange = async (transactionId: number, newStatus: 'pending' | 'accepted' | 'declined') => {
        try {
            const response = await fetch(`/api/admin/transactions/${transactionId}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '',
                },
                body: JSON.stringify({ status: newStatus }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            }

            setSuccess('Transaction status updated successfully!');
            fetchTransactions(); // Refresh the list
        } catch (err: any) {
            console.error('Failed to update status:', err);
            setError(`Failed to update status: ${err.message || 'Unknown error'}`);
        }
    };

    const handleDeleteTransaction = async (transactionId: number) => {
        if (!confirm('Are you sure you want to delete this transaction?')) {
            return;
        }

        try {
            const response = await fetch(`/api/admin/transactions/${transactionId}`, {
                method: 'DELETE',
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '',
                },
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            setSuccess('Transaction deleted successfully!');
            fetchTransactions(); // Refresh the list
        } catch (err: any) {
            console.error('Failed to delete transaction:', err);
            setError(`Failed to delete transaction: ${err.message || 'Unknown error'}`);
        }
    };

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: "Transactions",
            href: '/dashboard/transactions',
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <div className="max-w-7xl mx-auto py-10 sm:px-6 lg:px-8 w-full">
                <h1 className="text-3xl font-bold mb-6">Transaction Management</h1>

                {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">{error}</div>}
                {success && <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-4" role="alert">{success}</div>}

                <Table className='w-full'>
                    <TableCaption>A list of all transactions.</TableCaption>
                    <TableHeader>
                        <TableRow>
                            <TableHead>User</TableHead>
                            <TableHead>Code</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {transactions.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center">No transactions found.</TableCell>
                            </TableRow>
                        ) : (
                            transactions.map((transaction) => (
                                <TableRow key={transaction.id}>
                                    <TableCell>{transaction.user.name}</TableCell>
                                    <TableCell>{transaction.transaction_code}</TableCell>
                                    <TableCell>Rp. {transaction.total_amount}</TableCell>
                                    <TableCell>
                                        <select
                                            value={transaction.status}
                                            onChange={(e) => handleStatusChange(transaction.id, e.target.value as 'pending' | 'accepted' | 'declined')}
                                            className="rounded-md bg-black text-white border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                        >
                                            <option value="pending">Pending</option>
                                            <option value="accepted">Accepted</option>
                                            <option value="declined">Declined</option>
                                        </select>
                                    </TableCell>
                                    <TableCell>{new Date(transaction.created_at).toLocaleDateString()}</TableCell>
                                    <TableCell>
                                        <Button
                                            variant="destructive"
                                            onClick={() => handleDeleteTransaction(transaction.id)}
                                            className="text-sm"
                                        >
                                            Delete
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </AppLayout>
    );
}
