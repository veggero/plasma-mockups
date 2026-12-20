// Shared sample data so Kickoff, KRunner, the task manager and app mockups agree.
// Names and icons are the real ones from the apps' .desktop files.

export const USER = { name: "Alex Doe", login: "alex" };

// kirigami-addons/src/components/nameutils.cpp: avatar colors, picked by a hash of the name
// (Qt's hash is seeded per process, so the real color changes between sessions; this one is stable)
export const AVATAR_COLORS = ["#e93a9a", "#e93d58", "#e9643a", "#ef973c", "#e8cb2d", "#b6e521", "#3dd425", "#00d485", "#00d3b8", "#3daee9", "#b875dc", "#926ee4"];
// NameUtils::initialsFromString: drop "(...)", then first letters of the first and last word
export function initials(name) {
  const n = name.trim().replace(/^[#@]/, "").split("(")[0];
  const w = n.split(" ");
  if (w.length === 1) return n.charAt(0).toUpperCase();
  const [f, l] = [w[0], w[w.length - 1]];
  return (!f ? l.charAt(0) : !l ? f.charAt(0) : f.charAt(0) + l.charAt(0)).toUpperCase();
}
export function avatarColor(name) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.codePointAt(0)) >>> 0;
  return AVATAR_COLORS[h % (AVATAR_COLORS.length - 1)];
}

export const APPS = {
  firefox: { name: "Firefox", generic: "Web Browser", icon: "firefox", cat: "Internet" },
  kontact: { name: "Kontact", generic: "Personal Information Manager", icon: "kontact", cat: "Office" },
  systemsettings: { name: "System Settings", generic: "Configuration Tools", icon: "systemsettings", cat: "Settings" },
  dolphin: { name: "Dolphin", generic: "File Manager", icon: "org.kde.dolphin", cat: "System" },
  discover: { name: "Discover", generic: "Software Center", icon: "plasmadiscover", cat: "System" },
  konsole: { name: "Konsole", generic: "Terminal", icon: "utilities-terminal", cat: "System" },
  kate: { name: "Kate", generic: "Advanced Text Editor", icon: "kate", cat: "Development" },
  kwrite: { name: "KWrite", generic: "Text Editor", icon: "kwrite", cat: "Utilities" },
  okular: { name: "Okular", generic: "Document Viewer", icon: "okular", cat: "Office" },
  gwenview: { name: "Gwenview", generic: "Image Viewer", icon: "gwenview", cat: "Graphics" },
  ark: { name: "Ark", generic: "Archiving Tool", icon: "ark", cat: "Utilities" },
  kcalc: { name: "KCalc", generic: "Scientific Calculator", icon: "accessories-calculator", cat: "Utilities" },
  elisa: { name: "Elisa", generic: "Music Player", icon: "elisa", cat: "Multimedia" },
  haruna: { name: "Haruna", generic: "Media Player", icon: "haruna", cat: "Multimedia" },
  kdeconnect: { name: "KDE Connect", generic: "Device Synchronization", icon: "kdeconnect", cat: "Internet" },
  partitionmanager: { name: "KDE Partition Manager", generic: "Partition Editor", icon: "partitionmanager", cat: "System" },
  filelight: { name: "Filelight", generic: "Disk Usage Statistics", icon: "filelight", cat: "System" },
  kwalletmanager: { name: "KWalletManager", generic: "Wallet Management Tool", icon: "kwalletmanager", cat: "System" },
  kamoso: { name: "Kamoso", generic: "Webcam Recorder", icon: "kamoso", cat: "Multimedia" },
  skanpage: { name: "Skanpage", generic: "Scanning Application", icon: "skanpage", cat: "Graphics" },
  ktorrent: { name: "KTorrent", generic: "BitTorrent Client", icon: "ktorrent", cat: "Internet" },
  kdenlive: { name: "Kdenlive", generic: "Video Editor", icon: "kdenlive", cat: "Multimedia" },
  merkuro: { name: "Merkuro Calendar", generic: "Calendar Application", icon: "org.kde.merkuro.calendar", cat: "Office" },
  kmail: { name: "KMail", generic: "Mail Client", icon: "kmail", cat: "Internet" },
  korganizer: { name: "KOrganizer", generic: "Personal Organizer", icon: "korganizer", cat: "Office" },
  kaddressbook: { name: "KAddressBook", generic: "Address Book", icon: "kaddressbook", cat: "Office" },
  spectacle: { name: "Spectacle", generic: "Screenshot Capture Utility", icon: "spectacle", cat: "Graphics" },
  kinfocenter: { name: "Info Center", generic: "System Information", icon: "hwinfo", cat: "System" },
  systemmonitor: { name: "System Monitor", generic: "System Monitor", icon: "utilities-system-monitor", cat: "System" },
  welcome: { name: "Welcome Center", generic: "", icon: "start-here-kde-plasma", cat: "System" },
  kmenuedit: { name: "Menu Editor", generic: "", icon: "kmenuedit", cat: "Settings" },
  krunner: { name: "KRunner", generic: "", icon: "krunner", cat: "Utilities" },
  kwalletmanager5: null,
};
delete APPS.kwalletmanager5;

// Kickoff defaults: plasma-desktop/applets/kickoff/main.xml "favorites"
export const KICKOFF_FAVORITES = ["firefox", "kontact", "systemsettings", "dolphin", "discover"];

// Categories as Kickoff lists them (alphabetical, from the installed .desktop files), with the
// symbolic icons Kickoff shows in its sidebar
export const CATEGORIES = [
  ["Development", "applications-development-symbolic"],
  ["Games", "applications-games-symbolic"],
  ["Graphics", "applications-graphics-symbolic"],
  ["Help", "help-about-symbolic"],
  ["Internet", "applications-internet-symbolic"],
  ["Multimedia", "applications-multimedia-symbolic"],
  ["Office", "applications-office-symbolic"],
  ["Science & Math", "applications-science-symbolic"],
  ["System", "applications-system-symbolic"],
  ["Utilities", "applications-utilities-symbolic"],
];

// What the reference rig (Ubuntu 26.04 host + Plasma master, reference/plasma/*.png) shows, so
// side-by-side comparisons only show design differences. [name, description, icon]
export const RIG = {
  user: "KDE Plasma test user (nested sessions)",
  favorites: [["GNU Image Manipulation Program", "", "gimp"], ["Advanced Network Configuration", "", "preferences-system-network"],
    ["Discover", "", "plasmadiscover"], ["Dolphin", "", "system-file-manager"], ["Plasma Global Theme Explorer", "", "preferences-desktop-theme"],
    ["Synaptic Package Manager", "", "synaptic"], ["System Settings", "", "systemsettings"], ["Removable Drives and Media", "", "org.xfce.volman"],
    ["Google Chrome", "", "google-chrome"]],
  // categories that hold newly installed apps (green dot)
  newCategories: ["Help", "System"],
  all: [["A"], ["About Me", "Configure your profile image and contact details", "mugshot"],
    ["Advanced Network Configuration", "Manage and change your network connection settings", "preferences-system-network"],
    ["Application Finder", "Find and launch applications installed on your system", "org.xfce.appfinder"],
    ["Atril Document Viewer", "View multi-page documents", "atril"],
    ["B"], ["Blender", "3D modeling, animation, rendering and post-production", "blender"],
    ["Bluetooth Manager", "Blueman Bluetooth Manager", "blueman"], ["Bulk Rename", "Rename Multiple Files", "org.xfce.thunar"],
    ["C"], ["Catfish File Search", "Search the file system", "org.xfce.catfish"], ["Character Map", "Insert special characters into documents", "accessories-character-map"]],
  search: { query: "fire", items: [["Applications"], ["Kdenlive", "Video Editor", "kdenlive"], ["LibreOffice", "Office", "libreoffice-startcenter"],
    ["LibreOffice Writer", "Word Processor", "libreoffice-writer"], ["LibreOffice Math", "Formula Editor", "libreoffice-math"],
    ["LibreOffice Draw", "Drawing Program", "libreoffice-draw"], ["LibreOffice Calc", "Spreadsheet", "libreoffice-calc"],
    ["LibreOffice Impress", "Presentation", "libreoffice-impress"], ["Thunar Preferences", "Configure the Thunar file manager", "org.xfce.thunar"],
    ["Catfish File Search", "File search", "org.xfce.catfish"], ["Thunar File Manager", "File Manager", "org.xfce.thunar"],
    ["xfreerdp", "", "FreeRDP"]] },
  places: [["Applications"], ["Show KRunner", "Search, calculate, or run a command", "krunner"],
    ["System Settings", "Configure the system’s behavior and appearance", "systemsettings"],
    ["Info Center", "Learn about the system’s hardware and status", "hwinfo"],
    ["Discover", "Install and remove apps and add-ons", "plasmadiscover"],
    ["Places"], ["Home", "", "user-home"], ["Desktop", "", "user-desktop"], ["Documents", "", "folder-documents"],
    ["Downloads", "", "folder-download"], ["Music", "", "folder-music"], ["Pictures", "", "folder-pictures"]],
  // KRunner results for "sett" (reference/plasma/krunner-results.png): [category] then [name, subtext, icon]
  krunner: { query: "sett", items: [["Applications"], ["LightDM GTK Greeter settings", "Configure …TK Greeter", "lightdm-gtk-greeter-settings"],
    ["System Settings", "", "systemsettings"], ["Onboard Settings", "", "onboard"], ["Volume Control", "", "multimedia-volume-control"],
    ["Thunar Preferences", "", "org.xfce.thunar"], ["Ristretto Image Viewer", "", "org.xfce.ristretto"], ["LibreOffice Impress", "", "libreoffice-impress"],
    ["System Settings"], ["Quick Settings", "", "preferences-desktop"], ["User Feedback", "", "preferences-desktop-feedback"],
    ["Touchpad", "", "preferences-desktop-touchpad"], ["Region & Language", "", "preferences-desktop-locale"],
    ["Global Shortcuts"], ["Users - System Settings", "", "systemsettings"], ["Documents"], ["kconf_updaterc", "", "text-plain"]] },
};
