export default {
  title: "Start here",
  tagline:
    "A semester-length course in algorithms and data structures, taught with the images, worklists and metadata you already handle every shift — and written in Python you type yourself.",
  blocks: [
    {
      t: "p",
      text: "You already run a scanner. You know that a study is not one file, that a protocol is a sequence of decisions, and that a worklist is a queue with humans attached. This course takes that knowledge and builds the computer-science layer on top of it: how to store a study index so a lookup is instant, why a reconstruction pipeline that is fine at 40 slices dies at 4,000, and how to schedule six scanners without starving the emergency list.",
    },
    {
      t: "p",
      text: "It is a real course, not a list of videos. Every module has three lessons, every lesson has a program you type by hand, a quiz that checks whether the idea landed, and an exercise that changes the program so you cannot coast on memorisation. Three capstones at the end combine everything into programs you can put on GitHub.",
    },
    {
      t: "note",
      kind: "mri",
      title: "Why the radiology framing is not decoration",
      text: "A hash table is easier to remember when it is the patient index that finds a prior study in 3 ms. A priority queue is easier to remember when it is the trauma list. The domain gives every abstraction a job, and that is exactly how experienced engineers hold these ideas in their heads.",
    },
    { t: "h", text: "How each lesson works" },
    {
      t: "ol",
      items: [
        "**The situation.** A short, concrete scene from a department — a night shift, a protocol change, a broken worklist.",
        "**The idea.** The abstraction named properly, with its cost and its failure modes, in plain language.",
        "**The program.** A complete Python file, 30–80 lines, that you type into VS Code and run. It prints real output you can compare against.",
        "**The check.** Two or three questions with explanations, so a wrong answer teaches you something instead of just scoring you.",
        "**Your turn.** A starter file and three tasks that force you to change the algorithm. The solution is hidden until you ask for it.",
      ],
    },
    {
      t: "note",
      kind: "tip",
      title: "The only rule that matters",
      text: "Never paste code from this site. Type it. Reading code feels like learning; typing it is learning. Your fingers hit the bugs your eyes skip.",
    },
    { t: "h", text: "Set up your machine (20 minutes, once)" },
    {
      t: "p",
      text: "You need three things: Python 3.10 or newer, VS Code, and a folder for this course. Nothing else — every program uses the standard library only, so there is no `pip install` step and nothing to break six months from now.",
    },
    {
      t: "ol",
      items: [
        "Install Python from [python.org/downloads](https://www.python.org/downloads/). On Windows, tick **Add python.exe to PATH** during setup.",
        "Install [VS Code](https://code.visualstudio.com/) and, from the Extensions panel, the **Python** extension published by Microsoft.",
        "Create a folder called `cs214` somewhere sensible, then in VS Code choose **File → Open Folder** and select it.",
        "Open the integrated terminal from **View → Terminal** and confirm the interpreter: `python --version`.",
        "Optional but recommended: `python -m venv .venv`, then activate it — Windows: run the `activate` script inside `.venv/Scripts`, then macOS/Linux: `source .venv/bin/activate`.",
      ],
    },
    {
      t: "code",
      filename: "check_setup.py",
      caption: "Type this into a new file and run it with `python check_setup.py`. If it prints 3.10 or higher, you are ready.",
      code: `import sys

print("Python", sys.version.split()[0])
print("Platform:", sys.platform)

if sys.version_info >= (3, 10):
    print("Ready. Open the first lesson and start typing.")
else:
    print("Install Python 3.10 or newer from python.org, then reopen the terminal.")`,
    },
    { t: "h", text: "The folder you type into" },
    {
      t: "p",
      text: "Everything on this site is also a real file in the course repository. Create the same structure in your own folder, one file per lesson, and type each program from a blank file. When you get stuck, diff your file against the reference; do not copy the reference over your work.",
    },
    {
      t: "code",
      filename: "your folder",
      caption: "A structure you can keep for years. `code/` is your practice, `projects/` is your portfolio.",
      code: `cs214/
  code/
    m01/
      m01-l1_growth.py
      m01-l2_loop_lab.py
      m01-l3_benchmark.py
    m02/
      ...
    m11/
  projects/
    01_study_workflow/
    02_study_index/
    03_slice_pipeline/
  .venv/
  notes.md`,
    },
    {
      t: "p",
      text: "Run any file from the repository root so relative paths behave: `python code/m01/m01-l1_growth.py`. In VS Code, the play button in the top-right runs the file that is open; both are fine.",
    },
    { t: "h", text: "How to study so it sticks" },
    {
      t: "ul",
      items: [
        "**One lesson per sitting.** Thirty focused minutes beats three distracted hours. Close Slack, put the phone in another room.",
        "**Predict before you run.** Say out loud what the program will print. Being wrong is the fastest way to find the gap in your model.",
        "**Break it on purpose.** Delete the base case, feed it an empty list, double the input. You will remember the failure longer than the success.",
        "**Explain it to a colleague.** If you cannot explain a hash collision to another tech in two sentences, you do not own it yet.",
        "**Re-type from memory on Friday.** Open a blank file, write the week's main program, then diff. That is the whole revision strategy.",
      ],
    },
    {
      t: "note",
      kind: "warn",
      title: "Do not binge the modules",
      text: "This course is sequenced. Module 8 assumes you can build a queue without thinking. If you race ahead, graph traversal will feel like magic tricks instead of bookkeeping.",
    },
    { t: "h", text: "What you need to already know" },
    {
      t: "p",
      text: "Variables, `if`, `for`/`while`, functions with parameters and return values, lists, dictionaries, and enough classes to write `class Patient:` with an `__init__`. If any of that is shaky, spend a weekend on the Python tutorial's sections 3–9 and come back. You do **not** need calculus, linear algebra, or prior radiology study — you already have the radiology.",
    },
    { t: "h", text: "What this course will not do" },
    {
      t: "p",
      text: "It will not teach you a web framework, a database, or Kubernetes. It teaches the layer underneath all of them: choosing the right structure, estimating cost before you write, and proving your code correct on the inputs that actually occur. Those skills survive every framework you will ever learn.",
    },
  ],
  grading: [
    {
      t: "p",
      text: "There is no exam. Grade yourself on four levels for every lesson, honestly:",
    },
    {
      t: "table",
      head: ["Level", "Test", "If you fail"],
      rows: [
        ["**Runs**", "The program executes and prints what the lesson says it prints.", "Re-type it line by line; find the first line you cannot explain."],
        ["**Explains**", "You can say why each line exists, and what breaks if it is removed.", "Write the explanation as comments, in your own words."],
        ["**Adapts**", "You finish the exercise without looking at the solution.", "Re-read the idea section, then retry tomorrow — not in five minutes."],
        ["**Ships**", "You used the structure in a capstone or your own script.", "That is the capstones' job. Build them."],
      ],
    },
    {
      t: "note",
      kind: "info",
      title: "A course, not a certificate",
      text: "The progress ring in the sidebar is stored in your browser only. It is a study aid, not a credential. What counts is the code in your repository and your ability to explain it.",
    },
  ],
  planIntro: [
    {
      t: "p",
      text: "The schedule below assumes about eight hours a week: two weekday evenings and one longer weekend session. If you work full time — you do — protect one evening and one morning block instead of hoping for free time. The weeks are a pace, not a deadline.",
    },
    {
      t: "p",
      text: "Each week ends with a **deliverable** you can show: a running file, a written explanation, or a commit. Commit every week. A green contribution graph is a side effect; the real value is that your future self can see how you thought.",
    },
  ],
  plan: [
    { week: "1", focus: "Module 01 — complexity, growth rates, benchmarking", deliverable: "`m01` programs typed; a written paragraph on why an O(n²) loop dies at 4,000 slices." },
    { week: "2", focus: "Module 02 — dynamic arrays, 2D image grids, prefix sums", deliverable: "A 512×512 `list` of `list` with an ROI sum that runs in constant time per query." },
    { week: "3", focus: "Module 03 — hash tables, sets, the patient index", deliverable: "A dict-based index that answers “all prior studies for this patient” in one pass." },
    { week: "4", focus: "Module 04 — stacks, queues, deques, linked lists", deliverable: "A worklist simulator where urgent cases jump the queue." },
    { week: "5", focus: "Module 05 — recursion, binary search, quickselect", deliverable: "A recursive directory walk over a fake study tree, plus a bisect-based dose lookup." },
    { week: "6", focus: "Module 06 — sorting, stability, counting and radix sorts", deliverable: "A worklist sorted by four keys in the right order, with timings for three algorithms." },
    { week: "7", focus: "Module 07 — BSTs, AVL rotations, heaps", deliverable: "A priority queue built from scratch, then the same behaviour with `heapq`." },
    { week: "8", focus: "Module 08 — BFS/DFS, Dijkstra, topological sort, union-find", deliverable: "Connected-component labelling on a binary mask, and a transport route between departments." },
    { week: "9", focus: "Module 09 — memoisation, tabulation, knapsack, edit distance", deliverable: "A scanner-slot optimiser and a report diff, both with DP tables you can print." },
    { week: "10", focus: "Module 10 — greedy, intervals, two pointers, tries, LRU, streaming stats", deliverable: "An interval scheduler that proves when greedy is correct — and a counterexample where it is not." },
    { week: "11", focus: "Capstone 1 — study workflow simulator", deliverable: "A multi-file program in `projects/01_study_workflow/`, committed with a README." },
    { week: "12", focus: "Capstone 2 — study index and search CLI", deliverable: "A CLI that indexes 10,000 synthetic studies and answers queries in milliseconds." },
    { week: "13", focus: "Capstone 3 + Module 11", deliverable: "The slice pipeline analyser, a portfolio README, and a résumé bullet you can defend." },
    { week: "14", focus: "Interview drills and publishing", deliverable: "Three recorded mock explanations, a clean GitHub profile, and the site deployed to GitHub Pages." },
  ],
  faq: [
    {
      q: "I only know basic Python. Is this too hard?",
      a: "No, provided you can write a function with a loop and a list inside it. The first module starts from counting operations. What makes this course different is that every idea arrives attached to a job you already understand, so you are never learning abstraction in the abstract.",
    },
    {
      q: "Do I need maths beyond arithmetic?",
      a: "For this course, no. You need comfort with exponents and logarithms at the level of “halving 1,024 ten times gets you to 1”. Big-O is bookkeeping, not calculus. The optional stretch goals in the graph and DP modules use a little more, and they are marked.",
    },
    {
      q: "Why Python, when interviews often use Java or C++?",
      a: "Python keeps the algorithm visible. In an interview you will usually be allowed to pick; the patterns transfer directly, and Python is the fastest language for expressing a graph traversal or a DP table. If a job asks for Java, you will learn the syntax in a month — the data structures are the part that takes a year.",
    },
    {
      q: "How long until I am job-ready?",
      a: "This course plus the three capstones is roughly one semester at eight hours a week. Job-readiness also needs a portfolio, a readable GitHub, some SQL, and practice explaining your work out loud. Module 11 lays that out. Nobody can promise a timeline for a hiring market, and anyone who does is selling something.",
    },
    {
      q: "Will my radiology background actually help me get a job?",
      a: "It is a real advantage in health-tech, imaging informatics, PACS integration, clinical AI and medical device companies, where domain knowledge is scarce and expensive. It is neutral elsewhere. The move is to become the engineer who understands both sides, and to prove it with software — which is what the capstones are for.",
    },
    {
      q: "Can I do this on a work laptop or a tablet?",
      a: "A laptop with VS Code, yes. A tablet, no — you need a terminal and a keyboard. If your work machine is locked down, use a personal machine; nothing here needs admin rights beyond installing Python and VS Code.",
    },
  ],
};
