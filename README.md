# Memory Management Visualizer

An interactive, professional tool for visualizing and understanding operating system memory allocation techniques including Dynamic Partitioning, Paging, and Segmentation.

![Memory Management Visualizer](https://img.shields.io/badge/React-18.2.0-blue)
![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.3-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## 🚀 Features

### Memory Techniques
- **Dynamic Partitioning** - Variable-sized contiguous memory blocks
- **Paging** - Fixed-size pages (50 KB each)
- **Segmentation** - Logical memory segments (Code, Data, Stack, Heap)

### Allocation Strategies
- **First-fit** - Allocate first available block
- **Best-fit** - Allocate smallest sufficient block
- **Worst-fit** - Allocate largest available block

### Advanced Features
- ✅ Real-time memory statistics and utilization tracking
- ✅ Process management with visual feedback
- ✅ Memory defragmentation
- ✅ Allocation history with timestamps
- ✅ Auto-allocate mode for demonstrations
- ✅ Interactive block selection and details
- ✅ Two view modes: Blocks and Map
- ✅ Toast notifications for all operations
- ✅ Quick action buttons
- ✅ Professional, modern UI with smooth animations

## 📦 Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Setup

1. **Clone or create the project:**
```bash
npx create-react-app memory-visualizer
cd memory-visualizer
```

2. **Install dependencies:**
```bash
npm install lucide-react
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

3. **Copy all the files from this guide into your project**

4. **Start the development server:**
```bash
npm start
```

The app will open at [http://localhost:3000](http://localhost:3000)

## 🎯 Usage

### Basic Operations
1. **Select Memory Technique** - Choose from Dynamic Partitioning, Paging, or Segmentation
2. **Choose Allocation Strategy** - Select First-fit, Best-fit, or Worst-fit
3. **Add Process** - Enter size and name, then click "Add"
4. **Remove Process** - Hover over process card and click trash icon
5. **View Details** - Click any memory block to see detailed information

### Advanced Features
- **Auto-allocate**: Toggle checkbox to automatically generate and allocate random processes
- **Defragment**: Click to compact memory and eliminate fragmentation
- **Quick Actions**: Use preset buttons to quickly add small/medium/large processes
- **View Modes**: Switch between visual blocks and linear map view
- **History**: Track all allocation/deallocation operations

## 🏗️ Project Structure
```
memory-visualizer/
├── public/
│   └── index.html
├── src/
│   ├── index.js
│   ├── index.css
│   ├── App.js
│   └── MemoryVisualizer.js
├── package.json
├── tailwind.config.js
└── README.md
```

## 🛠️ Built With

- **React 18** - JavaScript library for building user interfaces
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Beautiful hand-crafted icons
- **Create React App** - Set up modern web app

## 📚 Learning Outcomes

This visualizer helps understand:
- Memory allocation algorithms (First-fit, Best-fit, Worst-fit)
- External vs Internal fragmentation
- Memory coalescing and defragmentation
- Process lifecycle and memory management
- Different memory management techniques used in operating systems

## 🎨 Features Showcase

### Statistics Dashboard
- Real-time memory utilization
- Allocated vs Free memory tracking
- Fragmentation monitoring
- Visual progress bars

### Process Management
- Color-coded processes
- Detailed process information (PID, size, start time)
- Interactive termination
- Process highlighting

### Memory Visualization
- Two view modes (Blocks/Map)
- Hexadecimal address display
- Click-to-select blocks
- Segment and page information

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest new features
- Submit pull requests

## 📄 License

This project is licensed under the MIT License.

## 👨‍💻 Author

Your Name - [Your GitHub](https://github.com/yourusername)

## 🙏 Acknowledgments

- Operating Systems concepts from various CS courses
- React and Tailwind CSS communities
- Lucide icons project

---

**Happy Learning! 🎓**"# Memory-Management-System" 
