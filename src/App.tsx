import { Routes, Route } from "react-router-dom";

import { AppDataProvider } from "./context/AppDataContext";
import AppShell from "./components/AppShell";

import Splash from "./pages/Splash";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import MeetDaisy from "./pages/MeetDaisy";
import BudgetSetup from "./pages/BudgetSetup";
import Dashboard from "./pages/Dashboard";
import Expenses from "./pages/Expenses";
import Goals from "./pages/Goals";
import Daisy from "./pages/Daisy";
import Profile from "./pages/Profile";
import Analytics from "./pages/Analytics";
import Report from "./pages/Report";

function App() {
  return (
    <AppDataProvider>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<Splash />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/meet-daisy" element={<MeetDaisy />} />
          <Route path="/budget-setup" element={<BudgetSetup />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/expenses" element={<Expenses />} />
          <Route path="/goals" element={<Goals />} />
          <Route path="/daisy" element={<Daisy />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/report" element={<Report />} />
        </Route>
      </Routes>
    </AppDataProvider>
  );
}

export default App;
