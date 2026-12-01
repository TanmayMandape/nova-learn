// ============================================================
// Pre-existing hardcoded lecture — appears automatically on load.
// No API calls, no backend writes, no demo toggle needed.
// All pages read from this single source of truth.
// ============================================================

// Shape matches /lectures/ backend response exactly
export const DEMO_LECTURE_RECORD = {
  id: "demo-ann-001",
  title: "Introduction to Artificial Neural Networks",
  department: "Artificial Neural Networks",
  created_at: "2026-11-22T10:30:00.000Z",
  transcript: `Good morning everyone. Today we begin our unit on Artificial Neural Networks, one of the most exciting areas of modern computing.

Let us start with some intuition. The human brain contains roughly 86 billion neurons. Each neuron receives signals, processes them, and passes output to other neurons. Artificial Neural Networks are mathematical models that mimic this behaviour computationally.

A single artificial neuron, sometimes called a node or unit, takes a set of numerical inputs — x1, x2, and x3. Each input is multiplied by a weight, which represents how important that input is to the final answer. The neuron also adds a bias term, which shifts the activation threshold.

The sum of weighted inputs plus bias is then passed through an activation function. The activation function decides whether the neuron should fire or not. Without activation functions, the entire network would just be a linear equation and could not learn complex patterns.

The simplest model of a neuron is called the Perceptron, introduced by Frank Rosenblatt in 1958. A perceptron takes binary inputs, computes a weighted sum, and outputs one or zero based on a threshold.

Now let us talk about activation functions. The Sigmoid function maps any input to a value between 0 and 1, which is useful for probability outputs. ReLU, or Rectified Linear Unit, simply outputs the input if it is positive and zero otherwise. ReLU is widely used in modern deep learning because it is computationally efficient and avoids the vanishing gradient problem. Tanh maps inputs to a range of minus one to plus one and is useful when outputs need to be centred around zero.

Forward propagation is the process of passing data through the network from input layer to output layer. At each layer, the weighted sums are computed and activation functions are applied. The final output is compared to the expected answer using a loss function.

Neural networks learn by adjusting weights during training via backpropagation combined with gradient descent to minimise the loss.

In terms of applications, neural networks are used in image recognition, speech recognition, natural language processing, medical diagnosis, financial prediction, and autonomous vehicles.`,
  summary: `📚 AI Generated Notes — Introduction to Artificial Neural Networks

1. DEFINITION
An Artificial Neural Network (ANN) is a computational model inspired by biological neural networks. It consists of layers of interconnected nodes (neurons) that process and transmit information.

2. COMPONENTS OF AN ARTIFICIAL NEURON
• Inputs (x₁, x₂, … xₙ): numerical values fed into the neuron.
• Weights (w₁, w₂, … wₙ): determine the importance of each input.
• Bias (b): a constant added to shift the activation threshold.
• Weighted Sum: z = (w₁x₁ + w₂x₂ + … + wₙxₙ) + b
• Activation Function: applied to z to produce output.

3. PERCEPTRON ARCHITECTURE
• The simplest neural network unit, introduced in 1958 by Frank Rosenblatt.
• Takes binary inputs, computes a weighted sum, outputs 0 or 1 based on a threshold.
• Cannot solve non-linearly separable problems (e.g. XOR).

4. WEIGHTS AND BIASES
• Weights control the strength of connection between neurons.
• Bias allows the activation to shift, independent of input.
• Both are adjusted during training via backpropagation.

5. ACTIVATION FUNCTIONS
• Sigmoid: σ(z) = 1/(1+e⁻ᶻ) → Output range: (0,1) — used for probability.
• ReLU: f(z) = max(0,z) → Efficient, avoids vanishing gradient — most popular today.
• Tanh: f(z) = (eᶻ−e⁻ᶻ)/(eᶻ+e⁻ᶻ) → Output range: (−1,1) — zero-centred.

6. FORWARD PROPAGATION
• Data flows: Input Layer → Hidden Layer(s) → Output Layer.
• At each layer: z = Wx + b, then apply activation function.
• Output compared to true labels using a loss function.

7. APPLICATIONS
• Image recognition (CNNs)
• Speech recognition and NLP
• Medical diagnosis
• Financial forecasting
• Autonomous vehicles
• Recommendation systems

8. KEY TAKEAWAYS
• ANNs are inspired by biology but implemented mathematically.
• A neuron computes: output = activation(Σ wᵢxᵢ + b)
• Activation functions introduce non-linearity — essential for learning complex patterns.
• Learning happens via backpropagation + gradient descent.`,
};

// Published assignment shape matches /assignments/published response
export const DEMO_ASSIGNMENT_RECORD = {
  id: "demo-assign-001",
  title: "Assignment 1 — Introduction to Artificial Neural Networks",
  author: "Faculty",
  created_at: "2026-11-22T11:00:00.000Z",
  keywords: [
    "Neural Networks", "Perceptron", "Weights", "Biases",
    "Activation Functions", "ReLU", "Sigmoid", "Forward Propagation",
    "Deep Learning", "Backpropagation",
  ],
  questions: {
    multiple_choice_questions: [
      {
        question: "What is an Artificial Neural Network primarily inspired by?",
        options: [
          "A) Electrical circuits",
          "B) Biological neural networks in the human brain",
          "C) Mathematical set theory",
          "D) Compiler design principles",
        ],
        answer: "B) Biological neural networks in the human brain",
        explanation: "ANNs mimic the way biological neurons receive, process, and transmit information.",
      },
      {
        question: "What does the bias term do in an artificial neuron?",
        options: [
          "A) Multiplies the input values",
          "B) Removes the need for weights",
          "C) Shifts the activation threshold independently of the input",
          "D) Normalises the output to between 0 and 1",
        ],
        answer: "C) Shifts the activation threshold independently of the input",
        explanation: "Bias allows a neuron to activate even when all inputs are zero.",
      },
      {
        question: "Which activation function outputs values strictly between 0 and 1?",
        options: ["A) ReLU", "B) Tanh", "C) Sigmoid", "D) Linear"],
        answer: "C) Sigmoid",
        explanation: "Sigmoid maps any real number to (0,1), useful for binary classification.",
      },
      {
        question: "What is the main advantage of ReLU?",
        options: [
          "A) It outputs values between −1 and 1",
          "B) It is computationally efficient and avoids the vanishing gradient problem",
          "C) It is the oldest known activation function",
          "D) It guarantees zero output for all negative inputs",
        ],
        answer: "B) It is computationally efficient and avoids the vanishing gradient problem",
        explanation: "ReLU's simplicity (max(0,z)) speeds training and prevents vanishing gradients.",
      },
      {
        question: "In forward propagation, data flows in which direction?",
        options: [
          "A) Output layer → Hidden layers → Input layer",
          "B) Input layer → Output layer → Hidden layers",
          "C) Input layer → Hidden layer(s) → Output layer",
          "D) Randomly between all layers",
        ],
        answer: "C) Input layer → Hidden layer(s) → Output layer",
        explanation: "Forward propagation moves data from input to output, computing weighted sums at each layer.",
      },
    ],
    short_answer_questions: [
      { question: "Define an Artificial Neural Network in one or two sentences." },
      { question: "What is the role of weights in an artificial neuron?" },
      { question: "Compare Sigmoid and Tanh activation functions. What is one key difference?" },
      { question: "What is a Perceptron and what is its limitation?" },
      { question: "Name three real-world applications of Artificial Neural Networks." },
    ],
  },
};

// Local knowledge base — answers ANN questions without any external API call
export const ANN_KNOWLEDGE_BASE: Record<string, string> = {
  "neural network": "An Artificial Neural Network (ANN) is a computational model inspired by biological neurons. It consists of layers of interconnected nodes that process inputs and produce outputs.",
  "ann": "ANN stands for Artificial Neural Network — a computational model composed of layers of neurons that learn patterns from data.",
  "perceptron": "A Perceptron is the simplest neural network unit introduced by Frank Rosenblatt in 1958. It takes binary inputs, computes a weighted sum, and outputs 0 or 1. Its limitation is it cannot solve non-linearly separable problems like XOR.",
  "weight": "Weights determine the importance or strength of each input connection. During training, weights are adjusted via backpropagation to minimise prediction error.",
  "bias": "A bias is a constant term added to the weighted sum that shifts the activation threshold independently of the inputs.",
  "activation function": "An activation function introduces non-linearity into the network. Common ones include Sigmoid (outputs 0 to 1), ReLU (outputs max(0,z)), and Tanh (outputs −1 to 1).",
  "sigmoid": "Sigmoid maps any real number to the range (0,1). Formula: σ(z) = 1/(1+e⁻ᶻ). Useful for binary classification and probability outputs.",
  "relu": "ReLU (Rectified Linear Unit) outputs the input if positive, zero otherwise: f(z) = max(0,z). It is computationally efficient and avoids the vanishing gradient problem.",
  "tanh": "Tanh maps inputs to the range (−1,1). It is zero-centred, which can help gradient-based optimisation converge faster than Sigmoid.",
  "forward propagation": "Forward propagation is the process of passing data from the input layer through hidden layers to the output layer. At each layer: z = Wx + b, then apply activation function.",
  "backpropagation": "Backpropagation calculates gradients of the loss function with respect to each weight. Combined with gradient descent, it updates weights to minimise prediction error.",
  "gradient descent": "Gradient descent is an optimisation algorithm that minimises the loss function by iteratively adjusting weights in the direction of the negative gradient.",
  "overfitting": "Overfitting occurs when a model learns the training data too well, including noise, and performs poorly on new unseen data. Techniques like dropout and regularisation help prevent it.",
  "application": "Neural networks are used in: image recognition, speech recognition, natural language processing, medical diagnosis, financial prediction, and autonomous vehicles.",
  "layer": "A neural network has three types of layers: Input layer (receives data), Hidden layer(s) (extract features), and Output layer (produces the final prediction).",
  "loss function": "A loss function measures the difference between the network's predicted output and the true expected output. Common examples include Mean Squared Error and Cross-Entropy Loss.",
};

export function getANNChatbotResponse(question: string): string {
  const lower = question.toLowerCase();
  for (const [key, answer] of Object.entries(ANN_KNOWLEDGE_BASE)) {
    if (lower.includes(key)) return answer;
  }
  if (lower.includes("what is") || lower.includes("define") || lower.includes("explain")) {
    for (const [key, answer] of Object.entries(ANN_KNOWLEDGE_BASE)) {
      if (lower.includes(key.split(" ")[0])) return answer;
    }
  }
  return "Based on the recorded lecture on Artificial Neural Networks: this specific detail was not covered in today's session. Please refer to your AI lecture notes or ask your faculty for clarification.";
}

// ── Backward-compatible exports used by DemoLecture.tsx pages ──

export const DEMO_LECTURE = {
  id: DEMO_LECTURE_RECORD.id,
  subject: DEMO_LECTURE_RECORD.department,
  title: DEMO_LECTURE_RECORD.title,
  department: DEMO_LECTURE_RECORD.department,
  created_at: DEMO_LECTURE_RECORD.created_at,
  date: "22 November 2026",
  duration: "45 minutes",
  status: "Recorded",
  faculty: "Faculty",
  summary: DEMO_LECTURE_RECORD.summary,
  isDemo: true,
  topics: [
    "Introduction to Neural Networks",
    "Biological vs Artificial Neurons",
    "Perceptron Architecture",
    "Weights and Biases",
    "Activation Functions (Sigmoid, ReLU, Tanh)",
    "Forward Propagation",
    "Applications of Neural Networks",
  ],
  learningOutcomes: [
    "Understand what an Artificial Neural Network is and how it is inspired by biology.",
    "Identify the components of a single artificial neuron.",
    "Describe the perceptron model and its role as the foundational unit.",
    "Explain how weights and biases influence a network's output.",
    "Compare activation functions: Sigmoid, ReLU, and Tanh.",
    "Trace the forward propagation process through a simple network.",
    "List at least four real-world applications of ANNs.",
  ],
  transcript: DEMO_LECTURE_RECORD.transcript,
  aiNotes: DEMO_LECTURE_RECORD.summary,
  attachedPDFs: [
    { name: "ANN_Introduction_Slides.pdf", size: "2.4 MB", pages: 42 },
    { name: "Perceptron_and_MLP_Notes.pdf", size: "1.1 MB", pages: 18 },
    { name: "Activation_Functions_Reference.pdf", size: "0.8 MB", pages: 12 },
  ],
};

export const DEMO_TOPICS = DEMO_LECTURE.topics;
export const DEMO_LEARNING_OUTCOMES = DEMO_LECTURE.learningOutcomes;
export const DEMO_ATTACHED_PDFS = DEMO_LECTURE.attachedPDFs;

export const DEMO_ASSIGNMENT = {
  id: DEMO_ASSIGNMENT_RECORD.id,
  title: DEMO_ASSIGNMENT_RECORD.title,
  lecture_id: DEMO_LECTURE_RECORD.id,
  generated_by: "AI",
  isDemo: true,
  created_at: DEMO_ASSIGNMENT_RECORD.created_at,
  author: DEMO_ASSIGNMENT_RECORD.author,
  questions_parsed: DEMO_ASSIGNMENT_RECORD.questions,
  questions: DEMO_ASSIGNMENT_RECORD.questions,
  mcq: DEMO_ASSIGNMENT_RECORD.questions.multiple_choice_questions,
  shortAnswer: DEMO_ASSIGNMENT_RECORD.questions.short_answer_questions.map((q, i) => ({
    question: q.question,
    sampleAnswer: [
      "An Artificial Neural Network is a computational model composed of layers of interconnected artificial neurons that learn patterns from data.",
      "Weights determine the importance of each input signal and are adjusted during training to minimise prediction error.",
      "Sigmoid outputs values in (0,1) while Tanh outputs values in (−1,1). Tanh is zero-centred, aiding faster convergence.",
      "A Perceptron is the simplest network unit that outputs 0 or 1. Its limitation is it cannot solve non-linearly separable problems like XOR.",
      "Three applications: (1) image recognition, (2) speech recognition, (3) medical diagnosis.",
    ][i],
  })),
};

/** Evaluate demo quiz answers locally — no backend needed */
export function evaluateDemoQuiz(studentAnswers: Record<number, string>): {
  score: number;
  grade: string;
  correct: number;
  total: number;
  feedback: string;
} {
  const mcq = DEMO_ASSIGNMENT_RECORD.questions.multiple_choice_questions;
  let correct = 0;
  mcq.forEach((q, i) => {
    if (studentAnswers[i] === q.answer) correct++;
  });
  const total = mcq.length;
  const score = Math.round((correct / total) * 100);
  const grade = score >= 90 ? "A+" : score >= 80 ? "A" : score >= 70 ? "B+" : score >= 60 ? "B" : score >= 50 ? "C" : score >= 40 ? "D" : "F";
  const feedback =
    score === 100
      ? "Perfect score! Excellent understanding of Artificial Neural Networks."
      : score >= 80
        ? "Great job! You have a solid grasp of ANN fundamentals."
        : score >= 60
          ? "Good effort. Review the topics you missed for a stronger foundation."
          : "Needs improvement. Please revisit the lecture material and try again.";
  return { score, grade, correct, total, feedback };
}
