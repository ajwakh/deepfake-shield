// Every form field in the app must have a label a screen reader can read.
import { act, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Scan from "./pages/Scan";
import History from "./pages/History";
import VideoDetection from "./pages/VideoDetection";
import AudioDetection from "./pages/AudioDetection";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminStats from "./pages/admin/AdminStats";
import Navbar from "./components/Navbar";
import UploadArea from "./components/UploadArea";
import { renderWithProviders, signInAs, unlabelledFields, DEMO_ADMIN, DEMO_USER } from "./test/utils";

const PAGES = [
  ["Login", <Login />, null],
  ["Register", <Register />, null],
  ["Scan", <Scan />, DEMO_USER],
  ["History", <History />, DEMO_USER],
  ["VideoDetection", <VideoDetection />, DEMO_USER],
  ["AudioDetection", <AudioDetection />, DEMO_USER],
  ["AdminUsers", <AdminUsers />, DEMO_ADMIN],
  ["AdminStats", <AdminStats />, DEMO_ADMIN],
  ["Navbar", <Navbar />, null],
  ["UploadArea", <UploadArea onSelect={() => {}} onClear={() => {}} />, null],
];

describe("Every form field has a label", () => {
  it.each(PAGES)("%s", async (_name, ui, user) => {
    if (user) signInAs(user);
    const { container } = renderWithProviders(ui);
    // Let data-driven pages finish loading so all their fields are on screen.
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
    const missing = unlabelledFields(container).map((field) => field.outerHTML);
    expect(missing).toEqual([]);
  });

  it("finds the history filter and the admin search by their labels", async () => {
    signInAs(DEMO_ADMIN);
    renderWithProviders(<><History /><AdminUsers /></>);
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
    expect(screen.getByLabelText("Show")).toBeInTheDocument();
    expect(screen.getByLabelText("Search users by name or email")).toBeInTheDocument();
  });

  it("labels the hidden file pickers on the video and audio pages", () => {
    signInAs(DEMO_USER);
    renderWithProviders(<><VideoDetection /><AudioDetection /></>);
    expect(screen.getByLabelText("Choose a video file")).toHaveAttribute("type", "file");
    expect(screen.getByLabelText("Choose an audio file")).toHaveAttribute("type", "file");
  });
});
