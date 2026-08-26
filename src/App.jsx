import { Route, Routes } from 'react-router-dom';
import RedirectIfIdentity from './components/RedirectIfIdentity';
import RequireIdentity from './components/RequireIdentity';
import { UserProvider } from './context/UserContext';
import CreateTrip from './pages/CreateTrip';
import Home from './pages/Home';
import JoinTrip from './pages/JoinTrip';
import NameEntry from './pages/NameEntry';
import TripDashboard from './pages/TripDashboard';

export default function App() {
  return (
    <UserProvider>
      <Routes>
        <Route
          path="/welcome"
          element={
            <RedirectIfIdentity>
              <NameEntry />
            </RedirectIfIdentity>
          }
        />

        <Route
          path="/"
          element={
            <RequireIdentity>
              <Home />
            </RequireIdentity>
          }
        />
        <Route
          path="/trips/new"
          element={
            <RequireIdentity>
              <CreateTrip />
            </RequireIdentity>
          }
        />
        <Route
          path="/trips/join"
          element={
            <RequireIdentity>
              <JoinTrip />
            </RequireIdentity>
          }
        />
        <Route
          path="/trips/:tripId"
          element={
            <RequireIdentity>
              <TripDashboard />
            </RequireIdentity>
          }
        />
      </Routes>
    </UserProvider>
  );
}
