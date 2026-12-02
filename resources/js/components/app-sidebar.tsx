import { Link, usePage } from '@inertiajs/react';
import { BookOpen, LayoutGrid, Users, Video } from 'lucide-react';
import AppLogo from '@/components/app-logo';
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
import { dashboard as adminDashboard } from '@/routes/admin';
import { dashboard as customerDashboard } from '@/routes/customer';
import * as customers from '@/routes/admin/customers';
import * as videos from '@/routes/admin/videos';
import * as accessRequests from '@/routes/admin/access-requests';
import * as catalog from '@/routes/customer/videos';
import * as history from '@/routes/customer/requests';

export function AppSidebar() {
    const { auth } = usePage().props;
    const overview = (auth.isAdmin ? adminDashboard : customerDashboard)();
    const dashboardItem = {
        title: 'Dashboard',
        href: overview,
        icon: LayoutGrid,
    };
    const items = auth.isAdmin
        ? [
              dashboardItem,
              { title: 'Pelanggan', href: customers.index(), icon: Users },
              { title: 'Video', href: videos.index(), icon: Video },
              {
                  title: 'Permintaan akses',
                  href: accessRequests.index(),
                  icon: BookOpen,
              },
          ]
        : [
              dashboardItem,
              { title: 'Katalog video', href: catalog.index(), icon: Video },
              {
                  title: 'Riwayat permintaan',
                  href: history.index(),
                  icon: BookOpen,
              },
          ];
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader className="px-3 py-4">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link
                                href={overview}
                                aria-label="Dashboard VideoAccess"
                            >
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain
                    items={items}
                    label={auth.isAdmin ? 'Administrasi' : 'Ruang kerja Anda'}
                />
            </SidebarContent>

            <SidebarFooter className="border-t">
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
