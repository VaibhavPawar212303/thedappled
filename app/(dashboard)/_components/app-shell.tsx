import Navbar from "./navbar";
import Sidebar from "./Sidebar";

// The signed-in app frame: fixed top navbar, fixed left sidebar (menu button on mobile), main area.
// Used by the dashboard routes and, for signed-in learners, by the Testing and DSA sections.
export const AppShell = ({ children }: { children: React.ReactNode }) => {
    return (
        <div className="h-full">
            <div className="h-[80px] md:pl-56 fixed inset-y-0 w-full z-50">
                <Navbar />
            </div>
            <div className="hidden md:flex h-full w-56 flex-col fixed inset-y-0 z-50">
                <Sidebar />
            </div>
            <main className="md:pl-60 h-full pt-24">
                {children}
            </main>
        </div>
    );
}
