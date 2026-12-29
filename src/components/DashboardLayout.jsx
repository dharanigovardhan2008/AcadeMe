import React, { useState } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

const DashboardLayout = ({ children }) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

    return (
        <div
            style={{
                display: 'flex',
                minHeight: '100vh',
                width: '100%',
                position: 'relative',
                background: '#F5F5F7',
            }}
        >
            {/* Dark Overlay Backdrop - Visible when Sidebar is open on ANY screen size */}
            {isSidebarOpen && (
                <div
                    onClick={toggleSidebar}
                    style={{
                        position: 'fixed', inset: 0,
                        background: 'rgba(0, 0, 0, 0.5)',
                        backdropFilter: 'blur(4px)',
                        zIndex: 40,
                        cursor: 'pointer',
                    }}
                />
            )}

            {/* Sidebar Overlay */}
            <Sidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />

            {/* Main Content Area */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', width: '100%' }}>
                <TopBar toggleSidebar={toggleSidebar} />
                <main style={{ flex: 1, overflowY: 'auto' }}>
                    <style>{`main>div{background:#F5F5F7!important}.calc-mesh-bg,.mc-mesh-bg,.cc-mesh-bg,.dash-bg-blob{display:none}`}</style>
                    {children}
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;