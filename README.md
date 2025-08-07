# WhatsApp Chat Analytics Dashboard

A comprehensive web application for analyzing WhatsApp group chat data from SQLite database files (msgstore.db). Features an interactive dashboard with statistics, charts, and a WhatsApp-style chat viewer.

## 🚀 Features

### Data Analysis
- **Flexible Message Retrieval**: Filter by limit (100, 500, 1000, all), time period (24h, 7d, 30d), and group
- **Comprehensive Statistics**: Total messages, messages per day, top senders
- **Operation Classification**: Automatically categorizes messages into operation types using keyword matching
- **Real-time Updates**: Auto-refresh every minute with manual refresh option

### Visualizations
- **Interactive Charts**: Line charts for daily messages, bar charts for top senders, pie charts for operations
- **Chat Viewer**: WhatsApp-style interface with message bubbles and sender information
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile devices

### Smart Features
- **Automatic File Detection**: Monitors msgstore.db for changes and reprocesses data automatically
- **Demo Data Fallback**: Uses sample data when database is missing or empty
- **Professional UI**: Clean, modern interface with smooth animations and hover effects

## 📋 Requirements

### Database Schema
The application expects a SQLite database (msgstore.db) with the following tables:

```sql
-- Messages table
message (
  _id, 
  chat_row_id, 
  sender_jid_row_id, 
  timestamp, 
  text_data, 
  from_me
)

-- Chats table
chat (
  _id, 
  jid_row_id, 
  subject
)

-- JID identifiers table
jid (
  _id, 
  raw_string
)
```

### Relationships
- `message.chat_row_id` → `chat._id`
- `chat.jid_row_id` → `jid._id` (group JID)
- `message.sender_jid_row_id` → `jid._id` (sender JID)

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### 1. Install Dependencies
```bash
npm install
```

### 2. Place Your Database
Place your `msgstore.db` file in the project root directory:
```
project-root/
├── msgstore.db        # Your WhatsApp database file
├── server.js
├── package.json
└── ...
```

### 3. Start the Backend Server
```bash
node server.js
```
Server runs on http://localhost:3001

### 4. Start the Frontend Development Server
In a new terminal:
```bash
npm run dev
```
Frontend runs on http://localhost:5173

## 🔧 Usage

### Accessing the Dashboard
1. Open your browser to http://localhost:5173
2. The dashboard will automatically load data from your database
3. If no database is found, demo data will be displayed

### Using Filters
- **Limit**: Choose how many messages to display (100, 500, 1000, all)
- **Time Period**: Filter messages by timeframe (24h, 7d, 30d)
- **Group**: Select specific WhatsApp groups or view all groups
- **Manual Refresh**: Click the refresh button to reload data immediately

### Chat Viewer
1. Click "View Chats" button to open the chat viewer
2. Search through messages using the search bar
3. Filter by specific groups
4. Messages display in WhatsApp-style bubbles with timestamps

### Operation Classification
Messages are automatically classified into categories based on keywords:

| Category | Keywords |
|----------|----------|
| Création d'un nouveau site | fondation, pylône, antenne, installation |
| Maintenance préventive | inspection, maintenance |
| Maintenance corrective | panne, réparation |
| Upgrade / Modernisation | upgrade, modernisation, swap |
| Audit | audit, contrôle |
| Démantèlement | démantèlement, dépose |

## 📊 API Endpoints

The backend provides the following REST API endpoints:

- `GET /api/messages?limit=100&since=7d&group=all` - Fetch filtered messages
- `GET /api/stats` - Get overall statistics
- `GET /api/operations` - Get operation classifications
- `GET /api/groups` - List available groups
- `GET /api/health` - Database status and health check

### Query Parameters
- `limit`: Number of messages (100, 500, 1000, all)
- `since`: Time period (24h, 7d, 30d)
- `group`: Group name or 'all'

## 🔄 Auto-Refresh System

The application includes intelligent auto-refresh functionality:

- **File Monitoring**: Automatically detects when msgstore.db is updated
- **Cache Management**: Only reprocesses data when the database file changes
- **Visual Feedback**: Shows toast notifications when new data is loaded
- **Manual Override**: Refresh button for immediate data reload

## 💾 Demo Data

When no database is available, the application displays demo data including:
- Sample messages from different operation categories
- Multiple group conversations
- Realistic timestamps and sender information
- Statistical data for charts and visualizations

## 🎨 Design Features

- **Modern UI**: Clean, professional interface with subtle shadows and rounded corners
- **Responsive Layout**: Optimized for all screen sizes with proper breakpoints
- **Color System**: Consistent color palette with primary blue, accent green, and semantic colors
- **Interactive Elements**: Hover states, smooth transitions, and micro-interactions
- **WhatsApp-Style Chat**: Familiar message bubble design with proper sender identification

## 🐛 Troubleshooting

### Database Not Found
- Ensure `msgstore.db` is in the project root directory
- Check file permissions and ensure the file is readable
- Verify the database file is not corrupted

### No Messages Displayed
- Check that your database contains group messages (JID ending with @g.us)
- Verify the database schema matches the expected structure
- Use demo data mode to test the interface

### Performance Issues
- Large databases may take time to process initially
- Use filters to limit the number of messages displayed
- The application caches data to improve subsequent loads

## 📝 Development

### Project Structure
```
src/
├── components/          # React components
│   ├── Dashboard.tsx    # Main dashboard layout
│   ├── StatsCards.tsx   # Statistics cards
│   ├── MessagesChart.tsx # Daily messages chart
│   ├── SendersChart.tsx  # Top senders chart
│   ├── OperationsChart.tsx # Operations pie chart
│   └── ChatViewer.tsx   # Chat viewing modal
├── types/
│   └── index.ts         # TypeScript type definitions
├── App.tsx              # Main application component
└── main.tsx             # Application entry point
```

### Technologies Used
- **Backend**: Node.js, Express, SQLite3
- **Frontend**: React, TypeScript, Tailwind CSS
- **Charts**: Chart.js, react-chartjs-2
- **Icons**: Lucide React
- **File Watching**: Chokidar

## 📄 License

This project is licensed under the MIT License.