<div align="center">
  <img src="assets/icons/icon128.png" alt="Leet-Push Logo" width="128"/>
  
  # Leet-Push 🚀
  
  **A production-ready Chrome Extension that automatically syncs your accepted LeetCode solutions directly to your GitHub repository.**
</div>

---

## ✨ Features

- ⚡ **Zero-Click Sync**: The extension works entirely in the background. Submit a solution on LeetCode, and once it's "Accepted", it instantly pushes to GitHub.
- 📝 **Rich README Generation**: Automatically creates a beautiful `README.md` for each problem containing the problem statement, constraints, hints, and time/space complexity estimations.
- 📊 **Root Statistics Dashboard**: Maintains a root `README.md` in your target repository that tracks your total problems solved, difficulty breakdowns (Easy/Medium/Hard), and language usage!
- 🔒 **Privacy First**: Operates 100% locally in your browser. It uses your Personal Access Token to talk directly to the GitHub API. No third-party servers, no data collection.
- 🌙 **Modern Dark UI**: Features a sleek, responsive popup and options dashboard.

---

## 📥 Installation

Since this extension is open-source and free, you can install it easily using Chrome's Developer Mode.

### Step 1: Download the Extension
1. Go to the [Releases page](https://github.com/Anonymous-0143/Leet-Push/releases) of this repository (or click the green **Code** button and select **Download ZIP**).
2. Extract the downloaded `.zip` file into a folder on your computer.

### Step 2: Load into Chrome
1. Open Google Chrome and type `chrome://extensions/` in the URL bar.
2. Toggle **Developer mode** ON (look in the top right corner).
3. Click the **Load unpacked** button in the top left.
4. Select the extracted `Leet-Push` folder.
5. The extension should now appear in your Chrome toolbar!

---

## ⚙️ Configuration

Before the extension can push code, you need to connect it to your GitHub account.

### 1. Create a GitHub Personal Access Token (PAT)
1. Log in to GitHub.
2. Go to **Settings** -> **Developer settings** -> **Personal access tokens** -> **Tokens (classic)**.
3. Click **Generate new token (classic)**.
4. Give it a note (e.g., "Leet-Push Extension").
5. Under **Select scopes**, check **only** the `repo` box (Full control of private repositories).
6. Click Generate, and **copy your new token**.

### 2. Set Up the Extension
1. Click the Leet-Push icon in your Chrome toolbar.
2. Click the ⚙️ (Settings) icon.
3. Fill in your details:
   - **GitHub Personal Access Token:** The token you just copied (`ghp_...`).
   - **GitHub Username:** Your GitHub username (e.g., `Anonymous-0143`).
   - **Repository Name:** The name of the repository you want to sync to (e.g., `leetcode-solutions`). *Note: You must create an empty repository with this name on GitHub first!*
4. Click **Save Settings**.

---

## 🚀 Usage

1. Open [LeetCode](https://leetcode.com/) and solve any problem.
2. Click **Submit**.
3. Once the result shows as **Accepted**, the extension will automatically extract your code and metrics.
4. You will see a Chrome system notification saying **LeetCode Sync Success**.
5. Check your GitHub repository—your code is now beautifully organized!

### Folder Structure Generated
The extension automatically organizes your repository like this:
```text
leetcode-solutions/
├── README.md               # Your automatically updating statistics dashboard!
├── Easy/
│   └── 0001-Two-Sum/
│       ├── solution.py     # Your submitted code
│       ├── README.md       # Problem description and constraints
│       └── metadata.json   # Tracking metadata
├── Medium/
└── Hard/
```

---

## 🛠️ Tech Stack

Built natively for speed and security without bloated frameworks.
- **Manifest V3**
- Vanilla JavaScript (ES2023)
- HTML5 / CSS3
- GitHub REST API v3
- LeetCode GraphQL API

## 📄 License
This project is licensed under the MIT License. Feel free to fork, modify, and contribute!
