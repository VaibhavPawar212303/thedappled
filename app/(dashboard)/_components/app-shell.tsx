import { cn } from "@/lib/utils";
import Navbar from "./navbar";
import Sidebar from "./Sidebar";

// The signed-in app frame: fixed top navbar, fixed left sidebar (menu button on mobile), main area.
// Used by the dashboard routes and, for signed-in learners, by the Testing and DSA sections.
// flush: the page's own header band touches the navbar and sidebar (Testing / DSA pages bring their own spacing).
export const AppShell = ({ children, flush = false }: { children: React.ReactNode; flush?: boolean }) => {
    return (
        <div className="app-shell h-full">
            <div className="h-[80px] md:pl-56 fixed inset-y-0 w-full z-50">
                <Navbar />
            </div>
            <div className="hidden md:flex h-full w-56 flex-col fixed inset-y-0 z-50">
                <Sidebar />
            </div>
            <main className={cn("h-full", flush ? "app-shell-flush md:pl-56 pt-20" : "md:pl-60 pt-24")}>
                {children}
            </main>
        </div>
    );
}
