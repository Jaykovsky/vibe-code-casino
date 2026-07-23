import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { WalletProvider } from "./shared/wallet/WalletContext";
import { ToastProvider } from "./shared/toast/ToastContext";
import { PrivateRoute } from "./shared/components/PrivateRoute";
import Landing from "./features/landing/Landing";
import Lobby from "./features/lobby/Lobby";
import History from "./features/history/History";
import Profile from "./features/profile/Profile";
import DiceGame from "./features/games/dice/DiceGame";
import SlotMachine from "./features/games/slots/SlotMachine";
import Blackjack from "./features/games/blackjack/Blackjack";

export default function App() {
  return (
    <ToastProvider>
      <WalletProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route
              path="/lobby"
              element={
                <PrivateRoute>
                  <Lobby />
                </PrivateRoute>
              }
            />
            <Route
              path="/history"
              element={
                <PrivateRoute>
                  <History />
                </PrivateRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <PrivateRoute>
                  <Profile />
                </PrivateRoute>
              }
            />
            <Route
              path="/games/dice"
              element={
                <PrivateRoute>
                  <DiceGame />
                </PrivateRoute>
              }
            />
            <Route
              path="/games/slots"
              element={
                <PrivateRoute>
                  <SlotMachine />
                </PrivateRoute>
              }
            />
            <Route
              path="/games/blackjack"
              element={
                <PrivateRoute>
                  <Blackjack />
                </PrivateRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </WalletProvider>
    </ToastProvider>
  );
}
