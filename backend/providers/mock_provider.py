"""Rich structured Mock AI provider for MindMap AI."""

import hashlib
import math
import uuid
from datetime import datetime, timezone
from typing import Any

from providers.base import AIProvider

BRANCH_PALETTE = [
    {"id": "violet", "hex": "#8B5CF6", "glow": "rgba(139, 92, 246, 0.35)"},
    {"id": "cyan", "hex": "#06B6D4", "glow": "rgba(6, 182, 212, 0.35)"},
    {"id": "fuchsia", "hex": "#D946EF", "glow": "rgba(217, 70, 239, 0.35)"},
    {"id": "emerald", "hex": "#10B981", "glow": "rgba(16, 185, 129, 0.35)"},
    {"id": "amber", "hex": "#F59E0B", "glow": "rgba(245, 158, 11, 0.35)"},
    {"id": "sky", "hex": "#38BDF8", "glow": "rgba(56, 189, 248, 0.35)"},
]

CURATED_TOPICS: dict[str, dict[str, Any]] = {
    "neural networks": {
        "summary": "Neural networks are computational models inspired by biological brains that learn hierarchical representations from data using weighted connections and optimization.",
        "branches": [
            {
                "label": "Core Architecture",
                "summary": "Layers of interconnected artificial neurons transform raw inputs into predictions.",
                "children": [
                    {
                        "label": "Perceptron & Weights",
                        "explanation": "A perceptron computes a weighted sum of inputs plus a bias term before passing the result through an activation function.",
                        "example": "Predicting pass/fail from study hours and attendance using learned weights w1 and w2.",
                        "keyPoint": "Weights control feature importance; bias shifts the decision boundary.",
                    },
                    {
                        "label": "Activation Functions",
                        "explanation": "Non-linear functions like ReLU, Sigmoid, and GELU enable networks to model complex non-linear patterns.",
                        "example": "ReLU outputs max(0, x), preventing vanishing gradients in deep hidden layers.",
                        "keyPoint": "Without non-linear activations, any deep network collapses into a single linear layer.",
                    },
                    {
                        "label": "Hidden Layers & Depth",
                        "explanation": "Stacked intermediate layers extract progressively higher-level abstractions from raw input features.",
                        "example": "In vision, early layers detect edges while deeper layers recognize faces or objects.",
                        "keyPoint": "Depth increases representational efficiency for hierarchical data.",
                    },
                ],
            },
            {
                "label": "Training & Optimization",
                "summary": "Iterative parameter updates minimize prediction error on training examples.",
                "children": [
                    {
                        "label": "Loss Functions",
                        "explanation": "Quantify the discrepancy between predicted outputs and ground-truth labels (e.g., Cross-Entropy or MSE).",
                        "example": "Binary Cross-Entropy heavily penalizes confident wrong probabilities.",
                        "keyPoint": "Choosing the right loss aligns optimization with the task objective.",
                    },
                    {
                        "label": "Backpropagation",
                        "explanation": "Applies the chain rule of calculus backward from the loss to compute exact gradients for every weight.",
                        "example": "Automatic differentiation frameworks like PyTorch track operations in a computation graph.",
                        "keyPoint": "Backpropagation makes training multi-layer networks computationally tractable.",
                    },
                    {
                        "label": "Gradient Descent & Adam",
                        "explanation": "Optimizers step parameters opposite the gradient; Adam adapts learning rates per parameter using momentum.",
                        "example": "Using learning rate 3e-4 with AdamW for stable Transformer fine-tuning.",
                        "keyPoint": "Learning rate scheduling prevents overshooting minima late in training.",
                    },
                ],
            },
            {
                "label": "Regularization",
                "summary": "Techniques that prevent overfitting so models generalize to unseen test data.",
                "children": [
                    {
                        "label": "Dropout",
                        "explanation": "Randomly zeroes a fraction of neuron activations during training to prevent co-adaptation.",
                        "example": "Applying 0.2 dropout between dense classification layers.",
                        "keyPoint": "Acts like training an implicit ensemble of sub-networks.",
                    },
                    {
                        "label": "Batch & Layer Norm",
                        "explanation": "Normalizes intermediate activations to stabilize gradient flow and accelerate convergence.",
                        "example": "LayerNorm is standard inside Transformer attention and MLP blocks.",
                        "keyPoint": "Reduces internal covariate shift and sensitivity to initialization.",
                    },
                    {
                        "label": "Weight Decay & Early Stopping",
                        "explanation": "Penalizes large weights (L2 penalty) and halts training when validation loss stops improving.",
                        "example": "Monitoring validation accuracy every epoch and saving the best checkpoint.",
                        "keyPoint": "Always evaluate generalization on a held-out validation split.",
                    },
                ],
            },
            {
                "label": "Modern Architectures",
                "summary": "Specialized network topologies tailored to images, sequences, and multimodal reasoning.",
                "children": [
                    {
                        "label": "CNNs for Spatial Data",
                        "explanation": "Convolutional filters share weights across spatial locations to capture local patterns efficiently.",
                        "example": "ResNet uses residual skip connections to train 50+ convolutional layers.",
                        "keyPoint": "Translation equivariance and parameter sharing make CNNs ideal for vision.",
                    },
                    {
                        "label": "Transformers & Attention",
                        "explanation": "Self-attention computes dynamic pairwise relationships across all tokens in parallel.",
                        "example": "Large Language Models predict next tokens using multi-head causal self-attention.",
                        "keyPoint": "Replaced sequential RNN bottlenecks with parallelizable global context.",
                    },
                    {
                        "label": "Autoencoders & Diffusion",
                        "explanation": "Generative models learn latent representations or iterative denoising to synthesize new samples.",
                        "example": "Latent diffusion models generate high-resolution images from text prompts.",
                        "keyPoint": "Generative modeling learns the underlying probability distribution of data.",
                    },
                ],
            },
        ],
    },
    "photosynthesis": {
        "summary": "Photosynthesis converts solar energy, water, and carbon dioxide into glucose and oxygen inside chloroplasts, sustaining nearly all life on Earth.",
        "branches": [
            {
                "label": "Chloroplast Structure",
                "summary": "Specialized plant organelle housing pigments and enzymes for light capture and carbon fixation.",
                "children": [
                    {
                        "label": "Thylakoid Membranes",
                        "explanation": "Flattened membrane sacs stacked into grana where light-dependent reactions occur.",
                        "example": "Chlorophyll molecules embedded in thylakoid membranes absorb red and blue photons.",
                        "keyPoint": "High surface area maximizes photon capture and proton gradient formation.",
                    },
                    {
                        "label": "Stroma Matrix",
                        "explanation": "Fluid-filled space surrounding thylakoids containing Rubisco and Calvin cycle enzymes.",
                        "example": "CO2 diffuses into the stroma to be fixed into organic 3-carbon sugars.",
                        "keyPoint": "Separates ATP/NADPH generation from sugar synthesis.",
                    },
                    {
                        "label": "Photosystems I & II",
                        "explanation": "Protein-pigment complexes that excite electrons and initiate the electron transport chain.",
                        "example": "Photosystem II splits water molecules (photolysis), releasing O2 gas.",
                        "keyPoint": "PSII acts first in the Z-scheme despite its historical naming.",
                    },
                ],
            },
            {
                "label": "Light-Dependent Reactions",
                "summary": "Capture solar energy to split water and produce chemical energy carriers ATP and NADPH.",
                "children": [
                    {
                        "label": "Photolysis of Water",
                        "explanation": "Light energy splits H2O into protons, electrons, and molecular oxygen.",
                        "example": "Two water molecules yield 1 O2, 4 H+, and 4 energized electrons.",
                        "keyPoint": "Water is the ultimate electron donor in oxygenic photosynthesis.",
                    },
                    {
                        "label": "Electron Transport Chain",
                        "explanation": "Excited electrons pass through plastoquinone and cytochrome b6f, pumping protons into the lumen.",
                        "example": "Creates an electrochemical proton motive force across the thylakoid membrane.",
                        "keyPoint": "Links light absorption directly to proton gradient creation.",
                    },
                    {
                        "label": "Chemiosmosis & ATP Synthase",
                        "explanation": "Protons flow down their gradient through ATP synthase, phosphorylating ADP into ATP.",
                        "example": "Analogous to mitochondrial oxidative phosphorylation, called photophosphorylation.",
                        "keyPoint": "Produces ATP and NADPH required to power the Calvin cycle.",
                    },
                ],
            },
            {
                "label": "Calvin Cycle",
                "summary": "Light-independent reactions in the stroma that fix atmospheric CO2 into carbohydrates.",
                "children": [
                    {
                        "label": "Carbon Fixation",
                        "explanation": "Rubisco attaches CO2 to 5-carbon RuBP, forming unstable 6-carbon intermediates that split into 3-PGA.",
                        "example": "3 molecules of CO2 yield 6 molecules of 3-PGA.",
                        "keyPoint": "Rubisco is the most abundant protein on Earth.",
                    },
                    {
                        "label": "Reduction Phase",
                        "explanation": "ATP and NADPH reduce 3-PGA into energy-rich glyceraldehyde-3-phosphate (G3P).",
                        "example": "Out of 6 G3P molecules formed, 1 exits to build glucose and sucrose.",
                        "keyPoint": "Consumes 6 ATP and 6 NADPH per 3 CO2 fixed.",
                    },
                    {
                        "label": "Regeneration of RuBP",
                        "explanation": "Remaining 5 G3P molecules are rearranged using ATP to regenerate 3 RuBP acceptors.",
                        "example": "Ensures the cycle can continuously accept incoming CO2.",
                        "keyPoint": "Requires 3 additional ATP per turn of three CO2 molecules.",
                    },
                ],
            },
            {
                "label": "Limiting Factors & Adaptations",
                "summary": "Environmental variables and evolutionary pathways governing photosynthetic efficiency.",
                "children": [
                    {
                        "label": "Light, CO2 & Temperature",
                        "explanation": "Rate increases with light intensity and CO2 until enzymes saturate or heat denatures proteins.",
                        "example": "Greenhouses enrich CO2 to boost crop yield under bright lighting.",
                        "keyPoint": "Blackman's law: the scarcest factor caps the overall rate.",
                    },
                    {
                        "label": "C4 & CAM Pathways",
                        "explanation": "Spatial (C4) or temporal (CAM) CO2 concentration mechanisms minimize wasteful photorespiration.",
                        "example": "Corn uses C4 Kranz anatomy; desert cacti open stomata only at night (CAM).",
                        "keyPoint": "Crucial adaptations for hot, arid environments.",
                    },
                ],
            },
        ],
    },
    "operating systems": {
        "summary": "An Operating System manages hardware resources, abstracts physical devices, schedules execution, and provides secure isolation for user applications.",
        "branches": [
            {
                "label": "Process & Thread Management",
                "summary": "How the OS creates, schedules, and synchronizes concurrent units of execution.",
                "children": [
                    {
                        "label": "Process Control Block",
                        "explanation": "Kernel data structure tracking PID, CPU registers, memory maps, and open file descriptors.",
                        "example": "Context switching saves the current PCB state and loads the next runnable process.",
                        "keyPoint": "Processes have isolated virtual address spaces; threads share one.",
                    },
                    {
                        "label": "CPU Scheduling",
                        "explanation": "Algorithms like Round Robin, MLFQ, and CFS decide which ready task gets CPU cores.",
                        "example": "Linux CFS uses a red-black tree ordered by virtual runtime for fairness.",
                        "keyPoint": "Balances throughput, turnaround time, and interactive responsiveness.",
                    },
                    {
                        "label": "Synchronization & Deadlocks",
                        "explanation": "Mutexes, semaphores, and condition variables prevent race conditions on shared state.",
                        "example": "Ordering lock acquisitions globally prevents circular wait deadlocks.",
                        "keyPoint": "Deadlock requires mutual exclusion, hold-and-wait, no preemption, and circular wait.",
                    },
                ],
            },
            {
                "label": "Memory Management",
                "summary": "Virtualization of physical RAM to give each process safe, contiguous-looking memory.",
                "children": [
                    {
                        "label": "Virtual Memory & Paging",
                        "explanation": "Divides memory into fixed-size pages mapped to physical frames via page tables and the MMU.",
                        "example": "A 4 KB page size lets processes exceed physical RAM via swap space.",
                        "keyPoint": "TLB caches recent virtual-to-physical translations in hardware.",
                    },
                    {
                        "label": "Page Replacement",
                        "explanation": "When RAM is full, policies like LRU or Clock evict cold pages to disk.",
                        "example": "Thrashing occurs when working sets exceed available RAM, causing constant page faults.",
                        "keyPoint": "Spatial and temporal locality determine hit rates.",
                    },
                ],
            },
            {
                "label": "File Systems & Storage",
                "summary": "Persistent hierarchical organization of data blocks across disks and SSDs.",
                "children": [
                    {
                        "label": "Inodes & Directories",
                        "explanation": "Inodes store file metadata and block pointers while directories map names to inode numbers.",
                        "example": "Hard links point multiple filenames to the exact same inode.",
                        "keyPoint": "Decouples human-readable names from physical disk layout.",
                    },
                    {
                        "label": "Journaling & Crash Safety",
                        "explanation": "Write-ahead logs record metadata changes before committing them so crashes leave consistent state.",
                        "example": "ext4 replays its journal on boot after an unexpected power loss.",
                        "keyPoint": "Prevents orphaned blocks and corrupted directory trees.",
                    },
                ],
            },
            {
                "label": "Kernel & Security",
                "summary": "Privilege separation between user space and hardware-controlling kernel space.",
                "children": [
                    {
                        "label": "System Calls & Traps",
                        "explanation": "Controlled CPU mode switches (Ring 3 to Ring 0) allow apps to request I/O or memory safely.",
                        "example": "read(), write(), fork(), and mmap() transition execution into kernel handlers.",
                        "keyPoint": "Applications cannot directly touch hardware or other processes' memory.",
                    },
                    {
                        "label": "Monolithic vs Microkernel",
                        "explanation": "Monolithic kernels run drivers in kernel space for speed; microkernels isolate them in user space.",
                        "example": "Linux is monolithic with loadable modules; seL4 is a formally verified microkernel.",
                        "keyPoint": "Trades raw IPC performance against fault isolation.",
                    },
                ],
            },
        ],
    },
    "quantum mechanics": {
        "summary": "Quantum mechanics describes nature at atomic and subatomic scales where energy is quantized, particles exhibit wave-particle duality, and outcomes are inherently probabilistic.",
        "branches": [
            {
                "label": "Foundational Principles",
                "summary": "Core postulates that depart sharply from classical Newtonian physics.",
                "children": [
                    {
                        "label": "Wave-Particle Duality",
                        "explanation": "Matter and light display interference like waves yet arrive in discrete quanta like particles.",
                        "example": "Single electrons fired through a double slit gradually build an interference pattern.",
                        "keyPoint": "De Broglie wavelength relates momentum to wavelength: lambda = h / p.",
                    },
                    {
                        "label": "Superposition & Wavefunction",
                        "explanation": "A quantum system exists in a linear combination of basis states described by psi(x, t).",
                        "example": "A qubit can be in alpha|0> + beta|1> until measured.",
                        "keyPoint": "Born rule: |psi|^2 gives the probability density of finding a particle.",
                    },
                    {
                        "label": "Heisenberg Uncertainty",
                        "explanation": "Conjugate pairs such as position and momentum cannot both be known with arbitrary precision.",
                        "example": "Confining an electron tightly in space widens its momentum spread.",
                        "keyPoint": "Fundamental property of waves, not a flaw in measurement instruments.",
                    },
                ],
            },
            {
                "label": "Mathematical Formalism",
                "summary": "Linear algebra and differential equations governing quantum state evolution.",
                "children": [
                    {
                        "label": "Schrodinger Equation",
                        "explanation": "Determines how the wavefunction evolves smoothly over time under a Hamiltonian operator.",
                        "example": "Time-independent form solves quantized energy levels of a particle in a box.",
                        "keyPoint": "Unitary evolution preserves total probability.",
                    },
                    {
                        "label": "Operators & Eigenvalues",
                        "explanation": "Physical observables correspond to Hermitian operators whose eigenvalues are possible measurements.",
                        "example": "Measuring spin along the z-axis collapses state to +hbar/2 or -hbar/2.",
                        "keyPoint": "Non-commuting operators cannot share simultaneous definite values.",
                    },
                ],
            },
            {
                "label": "Quantum Phenomena",
                "summary": "Counterintuitive physical behaviors with no classical counterpart.",
                "children": [
                    {
                        "label": "Quantum Tunneling",
                        "explanation": "Wavefunctions decay exponentially inside potential barriers, leaving non-zero transmission probability.",
                        "example": "Powers nuclear fusion in stars and scanning tunneling microscopes.",
                        "keyPoint": "Allows particles to cross barriers higher than their kinetic energy.",
                    },
                    {
                        "label": "Entanglement & Bell's Theorem",
                        "explanation": "Multi-particle states that cannot be factored into independent single-particle states.",
                        "example": "Measuring one entangled photon instantaneously determines the polarization correlation of its pair.",
                        "keyPoint": "Ruled out local hidden variable theories without enabling faster-than-light signaling.",
                    },
                ],
            },
            {
                "label": "Modern Applications",
                "summary": "Technologies harnessing quantum coherence, quantization, and entanglement.",
                "children": [
                    {
                        "label": "Semiconductors & Lasers",
                        "explanation": "Quantized energy bands in solids and stimulated emission underpin all modern electronics and fiber optics.",
                        "example": "Transistors rely on quantum bandgaps in silicon.",
                        "keyPoint": "First quantum revolution built modern computing and communications.",
                    },
                    {
                        "label": "Quantum Computing & QKD",
                        "explanation": "Quantum gates exploit interference for speedup on factoring, simulation, and provably secure key exchange.",
                        "example": "Shor's algorithm factors large integers exponentially faster than known classical algorithms.",
                        "keyPoint": "Decoherence and error correction remain central engineering challenges.",
                    },
                ],
            },
        ],
    },
}


def _slug_hash(text: str) -> int:
    return int(hashlib.sha256(text.lower().encode("utf-8")).hexdigest()[:8], 16)


def _difficulty_tone(difficulty: str) -> dict[str, str]:
    if difficulty == "Beginner":
        return {
            "depth_hint": "intuitive foundations and everyday analogies",
            "prefix": "Foundational overview",
            "question_style": "concept check",
        }
    if difficulty == "Advanced":
        return {
            "depth_hint": "formal mechanisms, edge cases, and system-level tradeoffs",
            "prefix": "Deep analytical breakdown",
            "question_style": "synthesis and analysis",
        }
    return {
        "depth_hint": "core mechanisms, relationships, and applied problem-solving",
        "prefix": "Structured concept breakdown",
        "question_style": "applied understanding",
    }


def _match_curated_topic(topic: str) -> dict[str, Any] | None:
    normalized = topic.lower().strip()
    for key, template in CURATED_TOPICS.items():
        if key in normalized or normalized in key:
            return template
    if "machine learning" in normalized or "deep learning" in normalized:
        return CURATED_TOPICS["neural networks"]
    if "os" == normalized or "kernel" in normalized or "process" in normalized:
        return CURATED_TOPICS["operating systems"]
    if "quantum" in normalized:
        return CURATED_TOPICS["quantum mechanics"]
    if "plant" in normalized or "chloroplast" in normalized:
        return CURATED_TOPICS["photosynthesis"]
    return None


def _build_dynamic_template(topic: str, subject: str, difficulty: str) -> dict[str, Any]:
    """Build a rich, subject-aware hierarchical template for any arbitrary topic."""
    tone = _difficulty_tone(difficulty)
    seed = _slug_hash(f"{topic}:{subject}:{difficulty}")

    angles = [
        {
            "label": "Core Concepts & Definitions",
            "summary": f"Essential vocabulary, mental models, and building blocks behind {topic}.",
            "children": [
                {
                    "label": f"Key Terminology in {topic}",
                    "explanation": f"Defines the fundamental terms and abstractions needed to reason accurately about {topic} within {subject} ({tone['depth_hint']}).",
                    "example": f"Creating a concise glossary mapping primary terms in {topic} to concrete mental models.",
                    "keyPoint": f"Precise definitions prevent ambiguity when solving {subject} problems.",
                },
                {
                    "label": "First Principles & Mechanism",
                    "explanation": f"Explains the underlying cause-and-effect rules that govern how {topic} operates.",
                    "example": f"Tracing a step-by-step input-to-output walkthrough of {topic} in practice.",
                    "keyPoint": "Mastering first principles lets you derive details instead of memorizing them.",
                },
                {
                    "label": "Historical Context & Motivation",
                    "explanation": f"Shows what problem {topic} emerged to solve and how prior approaches fell short.",
                    "example": f"Comparing legacy methods against modern {topic} frameworks in {subject}.",
                    "keyPoint": "Understanding why a concept exists clarifies when to apply it.",
                },
            ],
        },
        {
            "label": "Structure & Components",
            "summary": f"The interconnected parts that make up {topic} and how they interact.",
            "children": [
                {
                    "label": "Primary Building Blocks",
                    "explanation": f"Breaks {topic} into distinct functional subsystems or theoretical pillars.",
                    "example": f"Diagramming the core stages or layers of a standard {topic} workflow.",
                    "keyPoint": "Decomposing complex topics reduces cognitive load during revision.",
                },
                {
                    "label": "Relationships & Dependencies",
                    "explanation": f"Highlights how changes in one component of {topic} propagate across the whole system.",
                    "example": f"Analyzing feedback loops and bottlenecks within {topic}.",
                    "keyPoint": "Exam questions frequently test interactions between components.",
                },
                {
                    "label": "Governing Rules & Constraints",
                    "explanation": f"Identifies boundaries, invariants, and assumptions where {topic} holds true.",
                    "example": f"Testing edge cases where standard {topic} assumptions break down.",
                    "keyPoint": "Knowing limits prevents misapplying models out of context.",
                },
            ],
        },
        {
            "label": "Real-World Applications",
            "summary": f"Where {topic} creates measurable impact across {subject} and industry.",
            "children": [
                {
                    "label": "Case Study & Worked Example",
                    "explanation": f"Walks through a realistic scenario applying {topic} from problem statement to solution.",
                    "example": f"Applying {topic} techniques to solve a benchmark {subject} problem.",
                    "keyPoint": "Worked examples bridge abstract theory and exam execution.",
                },
                {
                    "label": "Modern Tools & Practice",
                    "explanation": f"Connects {topic} to contemporary methods, experiments, or engineering workflows.",
                    "example": f"How practitioners measure and validate outcomes when using {topic}.",
                    "keyPoint": "Practical context reinforces long-term memory retention.",
                },
            ],
        },
        {
            "label": "Analysis, Pitfalls & Mastery",
            "summary": f"Common misconceptions, comparative tradeoffs, and exam-ready synthesis for {topic}.",
            "children": [
                {
                    "label": "Common Misconceptions",
                    "explanation": f"Clarifies subtle traps students often encounter when first learning {topic}.",
                    "example": f"Distinguishing closely related concepts in {topic} that look similar on surface inspection.",
                    "keyPoint": "Spotting traps early boosts accuracy under timed exam conditions.",
                },
                {
                    "label": "Tradeoffs & Comparisons",
                    "explanation": f"Evaluates strengths, limitations, and alternative approaches to {topic}.",
                    "example": f"Building a comparison matrix contrasting {topic} against competing {subject} models.",
                    "keyPoint": "Critical comparison demonstrates mastery at the {difficulty} level.".format(
                        difficulty=difficulty
                    ),
                },
                {
                    "label": "Synthesis & Next Topics",
                    "explanation": f"Links {topic} to advanced follow-on themes in {subject} for continuous learning.",
                    "example": f"Mapping prerequisite concepts leading into {topic} and advanced extensions beyond it.",
                    "keyPoint": "Connect new knowledge to existing mental maps for durable recall.",
                },
            ],
        },
    ]

    if difficulty == "Advanced":
        angles.append(
            {
                "label": "Theoretical Extensions & Research",
                "summary": f"Frontier questions, formal proofs, and optimization challenges in {topic}.",
                "children": [
                    {
                        "label": "Formal Models & Edge Cases",
                        "explanation": f"Examines rigorous mathematical or theoretical formulations underpinning {topic}.",
                        "example": f"Deriving boundary behavior under extreme parameters in {topic}.",
                        "keyPoint": "Formal rigor exposes hidden assumptions.",
                    },
                    {
                        "label": "Open Problems & Frontiers",
                        "explanation": f"Explores active research debates and emerging paradigms transforming {topic}.",
                        "example": f"Recent breakthroughs extending {topic} capabilities in {subject}.",
                        "keyPoint": "Connects textbook mastery to cutting-edge inquiry.",
                    },
                ],
            }
        )

    # Rotate child order deterministically for variety when regenerating
    if seed % 2 == 1 and len(angles) > 3:
        angles[1], angles[2] = angles[2], angles[1]

    return {
        "summary": (
            f"{topic} is a pivotal concept in {subject}. This {difficulty.lower()}-level "
            f"mind map organizes {topic} into clear pillars covering core principles, "
            f"structural components, real-world applications, and critical analysis."
        ),
        "branches": angles,
    }


def _layout_mindmap(
    topic: str,
    subject: str,
    difficulty: str,
    template: dict[str, Any],
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Convert hierarchical template into React Flow nodes and edges with radial spacing."""
    nodes: list[dict[str, Any]] = []
    edges: list[dict[str, Any]] = []

    root_id = "root"
    nodes.append(
        {
            "id": root_id,
            "type": "mindMapNode",
            "position": {"x": 0, "y": 0},
            "data": {
                "label": topic,
                "level": 0,
                "color": "#8B5CF6",
                "glow": "rgba(139, 92, 246, 0.45)",
                "subject": subject,
                "difficulty": difficulty,
                "summary": template["summary"],
                "explanation": template["summary"],
                "example": f"Explore the surrounding branches to dive into every dimension of {topic}.",
                "keyPoint": f"Central topic for {subject} ({difficulty} level).",
                "collapsed": False,
                "parentId": None,
            },
        }
    )

    branches = template["branches"]
    total_branches = len(branches)
    branch_rx = 430
    branch_ry = 340
    leaf_radius_offset = 330

    for idx, branch in enumerate(branches):
        palette = BRANCH_PALETTE[idx % len(BRANCH_PALETTE)]
        angle = (2 * math.pi * idx / total_branches) - (math.pi / 2)
        bx = round(math.cos(angle) * branch_rx)
        by = round(math.sin(angle) * branch_ry)
        branch_id = f"branch-{idx + 1}"

        nodes.append(
            {
                "id": branch_id,
                "type": "mindMapNode",
                "position": {"x": bx, "y": by},
                "data": {
                    "label": branch["label"],
                    "level": 1,
                    "color": palette["hex"],
                    "glow": palette["glow"],
                    "summary": branch["summary"],
                    "explanation": branch["summary"],
                    "example": f"Click any sub-node under '{branch['label']}' for worked examples.",
                    "keyPoint": branch["summary"],
                    "collapsed": False,
                    "parentId": root_id,
                    "branchIndex": idx,
                },
            }
        )

        edges.append(
            {
                "id": f"e-{root_id}-{branch_id}",
                "source": root_id,
                "target": branch_id,
                "type": "smoothstep",
                "animated": False,
                "style": {"stroke": palette["hex"], "strokeWidth": 2.4},
                "data": {"color": palette["hex"]},
            }
        )

        children = branch.get("children", [])
        child_count = len(children)
        spread = min(1.75, max(0.85, (child_count - 1) * 0.78))

        for c_idx, child in enumerate(children):
            if child_count == 1:
                c_angle = angle
            else:
                offset = -spread / 2 + (spread * c_idx / (child_count - 1))
                c_angle = angle + offset
            cx = round(bx + math.cos(c_angle) * leaf_radius_offset)
            cy = round(by + math.sin(c_angle) * leaf_radius_offset)
            child_id = f"{branch_id}-leaf-{c_idx + 1}"

            nodes.append(
                {
                    "id": child_id,
                    "type": "mindMapNode",
                    "position": {"x": cx, "y": cy},
                    "data": {
                        "label": child["label"],
                        "level": 2,
                        "color": palette["hex"],
                        "glow": palette["glow"],
                        "summary": child["explanation"],
                        "explanation": child["explanation"],
                        "example": child.get("example", ""),
                        "keyPoint": child.get("keyPoint", ""),
                        "collapsed": False,
                        "parentId": branch_id,
                        "branchIndex": idx,
                    },
                }
            )

            edges.append(
                {
                    "id": f"e-{branch_id}-{child_id}",
                    "source": branch_id,
                    "target": child_id,
                    "type": "smoothstep",
                    "animated": False,
                    "style": {
                        "stroke": palette["hex"],
                        "strokeWidth": 1.75,
                        "strokeOpacity": 0.78,
                    },
                    "data": {"color": palette["hex"]},
                }
            )

    return nodes, edges


class MockAIProvider(AIProvider):
    """Structured mock AI provider keeping schema identical to future Bedrock output."""

    provider_name = "mock"

    def generate_mindmap(
        self, topic: str, subject: str, difficulty: str
    ) -> dict[str, Any]:
        template = _match_curated_topic(topic) or _build_dynamic_template(
            topic, subject, difficulty
        )
        nodes, edges = _layout_mindmap(topic, subject, difficulty, template)
        notes = self.generate_revision_notes(topic, topic, subject, difficulty, nodes)
        now = datetime.now(timezone.utc).isoformat()
        return {
            "id": str(uuid.uuid4()),
            "title": topic,
            "topic": topic,
            "subject": subject,
            "difficulty": difficulty,
            "summary": template["summary"],
            "nodes": nodes,
            "edges": edges,
            "notes": notes,
            "provider": self.provider_name,
            "createdAt": now,
            "updatedAt": now,
        }

    def regenerate_branch(
        self,
        topic: str,
        branch_label: str,
        subject: str,
        difficulty: str,
        branch_color: str,
        parent_id: str,
    ) -> dict[str, Any]:
        variant_id = uuid.uuid4().hex[:6]
        color = branch_color or "#06B6D4"
        glow = "rgba(6, 182, 212, 0.35)"

        fresh_children = [
            {
                "label": f"{branch_label}: Core Mechanism",
                "explanation": f"Explains the essential mechanics of '{branch_label}' within {topic} at a {difficulty.lower()} level.",
                "example": f"Worked breakdown showing how '{branch_label}' behaves in a real {subject} scenario.",
                "keyPoint": f"Connects '{branch_label}' directly back to the central goal of {topic}.",
            },
            {
                "label": f"{branch_label}: Applied Pattern",
                "explanation": f"Demonstrates practical application patterns and problem-solving workflows for '{branch_label}'.",
                "example": f"Applying '{branch_label}' to compare two competing approaches in {subject}.",
                "keyPoint": "Use concrete examples to verify conceptual understanding.",
            },
            {
                "label": f"{branch_label}: Key Pitfall & Check",
                "explanation": f"Highlights common errors and diagnostic checks when evaluating '{branch_label}'.",
                "example": f"Quick self-test: explain '{branch_label}' in two sentences without jargon.",
                "keyPoint": "Spotting edge cases separates surface familiarity from deep mastery.",
            },
        ]

        new_nodes: list[dict[str, Any]] = []
        new_edges: list[dict[str, Any]] = []
        for idx, child in enumerate(fresh_children):
            cid = f"{parent_id}-regen-{variant_id}-{idx + 1}"
            new_nodes.append(
                {
                    "id": cid,
                    "type": "mindMapNode",
                    "position": {"x": 220 * (idx - 1), "y": 240},
                    "data": {
                        "label": child["label"],
                        "level": 2,
                        "color": color,
                        "glow": glow,
                        "summary": child["explanation"],
                        "explanation": child["explanation"],
                        "example": child["example"],
                        "keyPoint": child["keyPoint"],
                        "collapsed": False,
                        "parentId": parent_id,
                    },
                }
            )
            new_edges.append(
                {
                    "id": f"e-{parent_id}-{cid}",
                    "source": parent_id,
                    "target": cid,
                    "type": "smoothstep",
                    "style": {
                        "stroke": color,
                        "strokeWidth": 1.75,
                        "strokeOpacity": 0.8,
                    },
                    "data": {"color": color},
                }
            )

        return {
            "parentId": parent_id,
            "nodes": new_nodes,
            "edges": new_edges,
            "provider": self.provider_name,
        }

    def assistant_query(
        self,
        concept: str,
        mode: str,
        topic: str,
        difficulty: str,
        context: str = "",
    ) -> dict[str, Any]:
        ctx_line = f" Context note: {context.strip()}" if context.strip() else ""

        if mode == "explain":
            return {
                "mode": mode,
                "concept": concept,
                "title": f"Simple Explanation: {concept}",
                "content": (
                    f"Think of **{concept}** as an essential building block inside **{topic}**. "
                    f"At the {difficulty.lower()} level, it works by turning complex inputs into a predictable, "
                    f"manageable step so the rest of the system can reason reliably.{ctx_line}"
                ),
                "highlights": [
                    f"Core role: anchors how {concept} supports {topic}.",
                    "Mental model: break the process into input -> rule -> outcome.",
                    "Exam tip: state both what it does and why it matters.",
                ],
                "provider": self.provider_name,
            }

        if mode == "examples":
            return {
                "mode": mode,
                "concept": concept,
                "title": f"Worked Examples: {concept}",
                "content": f"Two practical ways to see **{concept}** in action within **{topic}**:",
                "examples": [
                    {
                        "heading": "Everyday Analogy",
                        "body": f"Imagine organizing a busy airport terminal: {concept} acts like the routing signs and timing gates that keep travelers moving smoothly without bottlenecks.",
                    },
                    {
                        "heading": f"Academic / Problem-Solving Case ({difficulty})",
                        "body": f"When analyzing a {topic} problem, isolate {concept} first, check its boundary assumptions, and trace how changing its parameters alters the final output.{ctx_line}",
                    },
                ],
                "provider": self.provider_name,
            }

        if mode == "summary":
            return {
                "mode": mode,
                "concept": concept,
                "title": f"60-Second Summary: {concept}",
                "content": (
                    f"**{concept}** is a core sub-pillar of **{topic}**. Focus on three things: "
                    f"(1) its primary definition, (2) how it interacts with neighboring concepts, "
                    f"and (3) the main limitation or tradeoff to watch out for.{ctx_line}"
                ),
                "highlights": [
                    f"Definition: fundamental mechanism within {topic}.",
                    "Dependency: relies on clear inputs from upstream steps.",
                    "Takeaway: remember one concrete example to anchor recall.",
                ],
                "provider": self.provider_name,
            }

        # mode == "questions"
        return {
            "mode": "questions",
            "concept": concept,
            "title": f"Revision Check: {concept}",
            "content": f"Test your active recall on **{concept}** ({difficulty} level):",
            "questions": [
                {
                    "question": f"In your own words, what primary problem does {concept} solve inside {topic}?",
                    "answer": f"{concept} structures or regulates a critical step of {topic}, ensuring predictable behavior and preventing failure modes when complexity grows.",
                },
                {
                    "question": f"What happens if {concept} is misconfigured, absent, or pushed past its assumptions?",
                    "answer": f"Performance degrades or errors propagate downstream across {topic}, making validation and boundary checks essential.",
                },
                {
                    "question": f"Give one real-world or exam example illustrating {concept}.",
                    "answer": context.strip()
                    or f"A concrete {topic} scenario where {concept} directly determines the outcome or tradeoff.",
                },
            ],
            "provider": self.provider_name,
        }

    def generate_revision_notes(
        self,
        title: str,
        topic: str,
        subject: str,
        difficulty: str,
        nodes: list[dict[str, Any]],
    ) -> dict[str, Any]:
        """Compile structured, editable revision notes grouped by mind map branch."""
        by_id = {n.get("id"): n for n in nodes if n.get("id")}
        branches = [n for n in nodes if n.get("data", {}).get("level") == 1]
        leaves = [n for n in nodes if n.get("data", {}).get("level", 0) >= 2]

        sections: list[dict[str, Any]] = []
        for branch in branches:
            b_id = branch["id"]
            b_data = branch.get("data", {})
            child_nodes = [
                n for n in leaves if n.get("data", {}).get("parentId") == b_id
            ]
            points = []
            for child in child_nodes:
                c_data = child.get("data", {})
                points.append(
                    {
                        "id": str(uuid.uuid4()),
                        "heading": c_data.get("label", "Concept"),
                        "detail": c_data.get("explanation")
                        or c_data.get("summary")
                        or "",
                        "keyTakeaway": c_data.get("keyPoint", ""),
                        "important": True
                        if "key" in c_data.get("label", "").lower()
                        or len(points) == 0
                        else False,
                    }
                )
            sections.append(
                {
                    "id": b_id,
                    "title": b_data.get("label", "Section"),
                    "color": b_data.get("color", "#8B5CF6"),
                    "overview": b_data.get("summary")
                    or b_data.get("explanation")
                    or "",
                    "points": points,
                }
            )

        # Include orphan level-2 nodes if user added custom nodes without matching level-1
        assigned_ids = {
            c.get("id")
            for b in branches
            for c in leaves
            if c.get("data", {}).get("parentId") == b.get("id")
        }
        unassigned = [n for n in leaves if n.get("id") not in assigned_ids]
        if unassigned:
            sections.append(
                {
                    "id": "custom-additions",
                    "title": "Additional Study Concepts",
                    "color": "#06B6D4",
                    "overview": "Custom nodes and extensions added in the interactive workspace.",
                    "points": [
                        {
                            "id": str(uuid.uuid4()),
                            "heading": n.get("data", {}).get("label", "Custom Concept"),
                            "detail": n.get("data", {}).get("explanation")
                            or f"Part of {by_id.get(n.get('data', {}).get('parentId'), {}).get('data', {}).get('label', topic)}.",
                            "keyTakeaway": n.get("data", {}).get("keyPoint", ""),
                            "important": False,
                        }
                        for n in unassigned
                    ],
                }
            )

        root = next((n for n in nodes if n.get("data", {}).get("level") == 0), None)
        overview = (
            root.get("data", {}).get("summary")
            if root
            else f"Comprehensive {difficulty.lower()} study notes for {topic}."
        )

        return {
            "title": f"{title} — Revision Notes",
            "subject": subject,
            "difficulty": difficulty,
            "overview": overview,
            "sections": sections,
            "quickChecklist": [
                f"Can you explain {topic} clearly in 60 seconds?",
                "Can you trace how each main branch connects to the central idea?",
                "Have you reviewed the highlighted key takeaways and worked examples?",
            ],
            "updatedAt": datetime.now(timezone.utc).isoformat(),
        }
