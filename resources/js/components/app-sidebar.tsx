import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import { type NavItem } from '@/types';
import { Link } from '@inertiajs/react';
import { Book, BookOpen, Folder, MessageCircle, ReceiptText, ScrollText, ShoppingCart, UserSearch } from 'lucide-react';
import AppLogo from './app-logo';

const mainNavItems: NavItem[] = [
    {
        title: 'Books',
        href: '/dashboard/books',
        icon: Book,
    },
    {
        title: 'Categories',
        href: '/dashboard/categories',
        icon: ScrollText,
    },
    {
        title: 'Transactions',
        href: '/dashboard/transactions',
        icon: ReceiptText,
    },
    {
        title: 'Users',
        href: '/dashboard/users',
        icon: UserSearch,
    },
    {
        title: 'Chats',
        href: '/dashboard/chats',
        icon: MessageCircle,
    },
    {
        title: 'User Carts',
        href: '/dashboard/carts',
        icon: ShoppingCart,
    },
];



export function AppSidebar() {
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
