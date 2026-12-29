import React from "react";
import { ProfileProvider } from "./ProfileContext";
import { ProfileGate } from "./ProfileGate";
import Sidebar from "./Sidebar";
import Profile from "./Profile";
import Budget from "./Budget";
import Calendar from "./Calendar";
import Goals from "./Goals";
import Habits from "./Habits";
import TaskList from "./TaskList";
import FocusTimer from "./FocusTimer";
import Statistics from "./Statistics";
import DataBackup from "./DataBackup";

export default function App() {
  return (
    <ProfileProvider>
      <ProfileGate>
        <div style={{ display: "flex", minHeight: "100vh" }}>
          <Sidebar />
          <main style={{ flex: 1, padding: 24 }}>
            <Profile />
            <TaskList />
            <Habits />
            <Goals />
            <Budget />
            <Calendar />
            <FocusTimer />
            <Statistics />
            <DataBackup />
          </main>
        </div>
      </ProfileGate>
    </ProfileProvider>
  );
}
