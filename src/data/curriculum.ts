import type { Course, Difficulty, Priority, Track } from '../lib/types'

/**
 * Curriculum seed data — the universal structure (tracks / courses / lessons).
 * This is NOT user progress: every lesson starts Not Started and every
 * percentage starts at 0. Progress lives only in lesson_progress rows
 * (Supabase) or the clearly-labelled local cache.
 */

type T = [string, string[]] // [title, topics]

function mk(
  id: string, track: string, title: string, description: string,
  difficulty: Difficulty, hours: number, priority: Priority,
  prerequisites: string[], objectives: string[], topics: string[], project?: string,
): Course {
  return {
    id, track, title, description, difficulty, durationHours: hours, priority,
    prerequisites, objectives, topics, project,
    resources: [
      { title: 'Official documentation', url: 'https://duckduckgo.com/?q=' + encodeURIComponent(title), kind: 'docs' },
      { title: 'Video overview', url: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(title), kind: 'video' },
    ],
  }
}

function group(list: T[], track: string, difficulty: Difficulty, hours: number, priority: Priority, prereqOf: (i: number) => string[], descOf: (t: string) => string, objOf: (t: string) => string[]): Course[] {
  return list.map(([title, topics], i) => mk(
    `${track}-${String(i + 1).padStart(2, '0')}`, track, title, descOf(title),
    difficulty, hours, priority, prereqOf(i), objOf(title), topics,
  ))
}

const D = (t: string) => `Understand ${t} deeply — concepts, practice and real application, not just surface familiarity.`
const O = (t: string) => [`Explain ${t} in your own words`, `Solve practice problems in ${t} without notes`, `Apply ${t} in a small project or exercise`]

/* ---------------- TRACK A — Computer Science Foundations ---------------- */
const trackA: Track = {
  id: 'A', label: 'Track A', title: 'Computer Science Foundations',
  description: 'Degree and engineering foundations: programming, systems, databases and software engineering.',
  priority: 1,
  courses: group([
    ['Programming Fundamentals', ['What a program is', 'Variables and types', 'Input, output and operators', 'Control flow', 'Functions and scope', 'Debugging basics', 'Writing your first programs']],
    ['C Programming', ['C syntax and compilation', 'Pointers and memory', 'Arrays and strings', 'Structures and unions', 'File handling in C', 'Dynamic memory allocation', 'C lab programs']],
    ['Python Programming', ['Python setup and REPL', 'Data types and collections', 'Functions and modules', 'List comprehensions', 'Exception handling', 'File handling', 'Virtual environments']],
    ['Object-Oriented Programming', ['Classes and objects', 'Encapsulation', 'Inheritance', 'Polymorphism', 'Abstraction and interfaces', 'Design patterns intro', 'OOP in Python and Java']],
    ['Data Structures and Algorithms', ['Arrays and linked lists', 'Stacks and queues', 'Trees and graphs', 'Hashing', 'Sorting algorithms', 'Searching algorithms', 'Big-O analysis', 'Dynamic programming intro']],
    ['Database Management Systems', ['DBMS concepts', 'ER modelling', 'Relational model', 'Normalization (1NF–3NF)', 'Transactions and ACID', 'Indexing', 'DBMS lab work']],
    ['SQL and Database Design', ['SELECT, WHERE, ORDER BY', 'GROUP BY and HAVING', 'Joins', 'Subqueries and CTEs', 'Window functions', 'Query optimization', 'Schema design practice']],
    ['Operating Systems', ['Processes and threads', 'Scheduling algorithms', 'Memory management', 'File systems', 'Deadlocks', 'Linux processes', 'OS lab exercises']],
    ['Computer Networks', ['OSI and TCP/IP models', 'IP addressing and subnetting', 'DNS and HTTP', 'Sockets programming', 'Network security basics', 'Wireshark basics']],
    ['Computer Organization and Architecture', ['Number systems', 'CPU architecture', 'Memory hierarchy', 'Instruction sets', 'Cache and pipelining', 'Assembly basics']],
    ['Software Engineering', ['SDLC models', 'Requirements gathering', 'UML diagrams', 'Testing strategies', 'Version control workflows', 'Agile and Scrum']],
    ['Web Technologies', ['HTML and semantic markup', 'CSS and layout', 'JavaScript fundamentals', 'DOM and events', 'HTTP and REST basics', 'Building a small web app']],
    ['Git and GitHub', ['Git init, add, commit', 'Branching and merging', 'Rebasing', 'Pull requests and code review', 'Resolving conflicts', 'GitHub workflows']],
    ['Linux and Command Line', ['Filesystem and permissions', 'Shell commands', 'Pipes and redirection', 'Text processing (grep, sed, awk)', 'SSH and remote servers', 'Bash scripting']],
    ['Problem Solving and Computational Thinking', ['Decomposition', 'Pattern recognition', 'Abstraction', 'Algorithmic thinking', 'Pseudocode and flowcharts', 'Timed problem practice']],
  ], 'A', 'Beginner', 30, 1, (i) => (i === 0 ? [] : i <= 3 ? ['A-01'] : i === 4 ? ['A-03', 'A-04'] : ['A-01', 'A-03']), D, O),
}

/* ---------------- TRACK B — Mathematics for AI and Data Science ---------------- */
const trackB: Track = {
  id: 'B', label: 'Track B', title: 'Mathematics for AI and Data Science',
  description: 'The maths behind ML: linear algebra, calculus, probability, statistics and optimization — with formulas, worked examples and practice problems.',
  priority: 2,
  courses: group([
    ['Basic Mathematics for Computing', ['Sets and logic', 'Functions and relations', 'Exponents and logarithms', 'Sequences and series', 'Matrices intro', 'Modular arithmetic']],
    ['Linear Algebra', ['Vectors and vector spaces', 'Matrices and matrix multiplication', 'Determinants', 'Eigenvalues and eigenvectors', 'Singular Value Decomposition', 'Linear transformations', 'Applications in ML']],
    ['Calculus', ['Limits and continuity', 'Derivatives and rules', 'Partial derivatives', 'Gradients and Jacobians', 'Integrals', 'Chain rule in neural networks']],
    ['Probability Theory', ['Sample spaces and events', 'Conditional probability', 'Bayes theorem', 'Random variables', 'Expectation and variance', 'Common distributions']],
    ['Descriptive Statistics', ['Measures of centre', 'Measures of spread', 'Skewness and kurtosis', 'Visualising distributions', 'Outliers', 'Summary statistics in Python']],
    ['Inferential Statistics', ['Sampling distributions', 'Central Limit Theorem', 'Confidence intervals', 'Hypothesis testing', 'p-values', 't-tests, chi-square, ANOVA']],
    ['Discrete Mathematics', ['Logic and proofs', 'Sets and combinatorics', 'Graph theory', 'Recurrence relations', 'Boolean algebra', 'Counting principles']],
    ['Optimization Techniques', ['Convex functions', 'Gradient descent', 'Stochastic gradient descent', 'Learning rates and momentum', 'Constrained optimization', 'Lagrange multipliers']],
    ['Numerical Methods', ['Floating point and error', 'Solving linear systems', 'Numerical differentiation', 'Numerical integration', 'Root finding', 'Numerical stability']],
    ['Mathematical Foundations of Machine Learning', ['Loss functions as optimisation', 'Regularisation maths', 'Bias–variance tradeoff', 'PCA maths', 'Kernel methods', 'Information theory basics']],
  ], 'B', 'Intermediate', 35, 2, (i) => (i === 0 ? [] : i === 1 ? ['B-01'] : i === 2 ? ['B-01'] : ['B-01', 'B-02']), D, O),
}

/* ---------------- TRACK C — Data Science Core ---------------- */
const trackC: Track = {
  id: 'C', label: 'Track C', title: 'Data Science Core',
  description: 'From raw data to insight: Python data stack, cleaning, EDA, visualisation, storytelling and BI.',
  priority: 2,
  courses: group([
    ['Introduction to Data Science', ['What data science is', 'The data science workflow', 'Roles: analyst, scientist, engineer', 'CRISP-DM', 'Ethics intro', 'First end-to-end case study']],
    ['Python for Data Science', ['Python recap for data', 'Jupyter notebooks', 'Working with CSV/JSON', 'Dates and times', 'Debugging data code', 'Reproducible notebooks']],
    ['NumPy', ['Arrays and dtypes', 'Indexing and slicing', 'Broadcasting', 'Vectorisation', 'Linear algebra with NumPy', 'Random numbers and seeds']],
    ['Pandas', ['Series and DataFrames', 'Selecting and filtering', 'groupby and aggregation', 'Merging and joining', 'Reshaping data', 'Time series basics']],
    ['Data Cleaning and Preprocessing', ['Missing values', 'Duplicates', 'Outliers', 'Type conversion', 'String cleaning', 'Cleaning a messy dataset end-to-end']],
    ['Exploratory Data Analysis', ['Univariate analysis', 'Bivariate analysis', 'Correlation', 'Distributions by group', 'EDA report structure', 'EDA case study']],
    ['Data Visualization', ['Choosing the right chart', 'Visual perception principles', 'Colour and annotation', 'Storytelling with charts', 'Common visualisation mistakes']],
    ['Matplotlib', ['Figure and axes', 'Line, bar and scatter plots', 'Subplots', 'Customising styles', 'Saving publication-quality figures']],
    ['Seaborn', ['Statistical plots', 'Distribution plots', 'Categorical plots', 'Heatmaps', 'Pair plots', 'Seaborn + Matplotlib combos']],
    ['Statistical Analysis', ['Descriptive vs inferential', 'Correlation vs causation', 'Testing a business hypothesis', 'Effect sizes', 'Reporting statistics honestly']],
    ['SQL for Data Analytics', ['Analytical SQL recap', 'Window functions in practice', 'Cohort analysis', 'Funnel analysis', 'Retention queries', 'SQL case study']],
    ['Data Mining', ['Association rules', 'Pattern discovery', 'Anomaly detection', 'Text mining basics', 'Mining a real dataset']],
    ['Feature Engineering', ['Encoding categoricals', 'Scaling features', 'Creating time features', 'Text features', 'Feature selection', 'Avoiding data leakage']],
    ['Data Storytelling', ['Audience and message', 'Narrative structure', 'Insight hierarchy', 'Dashboard vs report', 'Presenting findings']],
    ['Business Intelligence', ['KPIs and metrics', 'Metric definitions', 'BI workflow', 'Stakeholder questions', 'BI case study']],
    ['Power BI or Tableau', ['Connecting data', 'Data modelling', 'DAX basics / calculated fields', 'Dashboard design', 'Publishing and sharing']],
    ['Data Ethics and Privacy', ['Bias in data', 'Privacy principles', 'Anonymisation', 'Consent and licensing', 'Responsible reporting']],
  ], 'C', 'Intermediate', 32, 2, (i) => (i === 0 ? [] : i === 1 ? ['A-03'] : i === 2 ? ['C-02'] : i === 3 ? ['C-02', 'C-03'] : ['C-02', 'C-04']), D, O),
}

/* ---------------- TRACK D — Machine Learning ---------------- */
const trackD: Track = {
  id: 'D', label: 'Track D', title: 'Machine Learning',
  description: 'Classical ML end to end: supervised and unsupervised learning, evaluation, tuning and interpretability.',
  priority: 3,
  courses: group([
    ['Introduction to Machine Learning', ['What ML is', 'Supervised vs unsupervised', 'The ML workflow', 'Train/test split', 'Baselines', 'First model with scikit-learn']],
    ['Supervised Learning', ['Labels and targets', 'Regression vs classification', 'Overfitting and underfitting', 'Bias–variance', 'Learning curves']],
    ['Unsupervised Learning', ['Clustering vs dimensionality reduction', 'When labels are missing', 'Evaluating unsupervised results', 'Use cases']],
    ['Regression Algorithms', ['Linear regression', 'Polynomial regression', 'Ridge and Lasso', 'Evaluating regression (MAE, RMSE, R²)', 'Regression case study']],
    ['Classification Algorithms', ['Logistic regression', 'KNN', 'Naive Bayes', 'SVM', 'Evaluating classification']],
    ['Decision Trees', ['How trees split', 'Entropy and Gini', 'Pruning', 'Visualising trees', 'Tree pitfalls']],
    ['Random Forest', ['Bagging', 'Feature importance', 'Out-of-bag error', 'Tuning forests', 'Forest case study']],
    ['Gradient Boosting', ['Boosting intuition', 'Gradient boosting steps', 'Learning rate and depth', 'Early stopping']],
    ['XGBoost', ['XGBoost parameters', 'Handling missing values', 'Regularisation in XGBoost', 'XGBoost case study']],
    ['Clustering', ['K-means', 'Choosing k', 'Hierarchical clustering', 'DBSCAN', 'Cluster evaluation']],
    ['Dimensionality Reduction', ['PCA', 'Explained variance', 't-SNE and UMAP', 'When to reduce dimensions']],
    ['Feature Selection', ['Filter methods', 'Wrapper methods', 'Embedded methods', 'Selection pitfalls']],
    ['Model Evaluation', ['Accuracy, precision, recall, F1', 'ROC-AUC and PR-AUC', 'Confusion matrices', 'Calibration', 'Error analysis']],
    ['Cross Validation', ['K-fold CV', 'Stratified CV', 'Time-series CV', 'Nested CV', 'Leakage in CV']],
    ['Hyperparameter Tuning', ['Grid search', 'Random search', 'Bayesian optimisation', 'Tuning budgets']],
    ['Scikit-learn', ['Estimators and pipelines', 'Preprocessing in pipelines', 'Column transformers', 'Persisting models']],
    ['Model Interpretability', ['Feature importance', 'SHAP', 'LIME', 'Partial dependence', 'Explaining to stakeholders']],
    ['ML Projects', ['House price prediction', 'Customer churn prediction', 'Fraud detection', 'End-to-end ML project']],
  ], 'D', 'Intermediate', 35, 3, (i) => (i === 0 ? ['C-04', 'B-04'] : i < 3 ? ['D-01'] : ['D-01', 'D-02']), D, O),
}

/* ---------------- TRACK E — Deep Learning ---------------- */
const trackE: Track = {
  id: 'E', label: 'Track E', title: 'Deep Learning',
  description: 'Neural networks from perceptrons to transformers, with PyTorch and real projects.',
  priority: 3,
  courses: group([
    ['Introduction to Neural Networks', ['Perceptrons', 'Why depth helps', 'Forward propagation', 'Loss functions', 'First neural network']],
    ['Artificial Neural Networks', ['MLPs', 'Hidden layers', 'Activation functions', 'Weights initialisation', 'ANN case study']],
    ['Activation Functions', ['Sigmoid, tanh, ReLU', 'Leaky ReLU, GELU', 'Softmax', 'Choosing activations']],
    ['Backpropagation', ['Chain rule recap', 'Gradients through layers', 'Computational graphs', 'Vanishing gradients']],
    ['Gradient Descent', ['Batch, stochastic, mini-batch', 'Learning rate schedules', 'Momentum', 'Adaptive methods']],
    ['Optimization Algorithms', ['Adam and AdamW', 'RMSprop', 'Weight decay', 'Comparing optimizers']],
    ['Convolutional Neural Networks', ['Convolutions', 'Pooling', 'Classic CNN architectures', 'Image classification']],
    ['Recurrent Neural Networks', ['Sequences', 'RNN cells', 'Vanishing gradients in RNNs', 'Sequence tasks']],
    ['LSTM and GRU', ['Gates in LSTM', 'GRU vs LSTM', 'Sequence modelling practice']],
    ['Attention Mechanisms', ['Attention intuition', 'Self-attention', 'Attention weights', 'Attention visualisation']],
    ['Transformers', ['Transformer architecture', 'Positional encoding', 'Multi-head attention', 'Encoder vs decoder']],
    ['PyTorch', ['Tensors', 'Autograd', 'nn.Module', 'Data loaders', 'Training loops', 'GPU training']],
    ['TensorFlow and Keras', ['Keras Sequential API', 'Functional API', 'Callbacks', 'TF vs PyTorch']],
    ['Model Training and Evaluation', ['Overfitting in DL', 'Regularisation', 'Early stopping', 'Checkpointing', 'Evaluation metrics']],
    ['GPU Computing', ['CUDA basics', 'Mixed precision', 'Batch sizing', 'Profiling training']],
    ['Deep Learning Projects', ['Handwritten digit recognition', 'Image classification', 'Text classification', 'End-to-end DL project']],
  ], 'E', 'Advanced', 40, 3, (i) => (i === 0 ? ['D-01', 'B-02', 'B-03'] : ['E-01']), D, O),
}

/* ---------------- TRACK F — AI Engineering (PRIMARY SPECIALIZATION) ---------------- */
const trackF: Track = {
  id: 'F', label: 'Track F', title: 'AI Engineering',
  description: 'PRIMARY SPECIALIZATION. Building, integrating, evaluating and shipping production AI systems — LLMs, RAG, agents and APIs.',
  priority: 4,
  courses: group([
    // Foundations 1-8
    ['AI Engineering Fundamentals', ['What AI engineering is', 'AI engineer vs ML engineer vs data scientist', 'The AI application stack', 'APIs, models and infra', 'Shipping your first AI feature']],
    ['Python for AI Applications', ['Async Python', 'Type hints and Pydantic', 'HTTP clients', 'Working with JSON', 'Logging and config']],
    ['AI System Architecture', ['Request/response flow', 'Model as a service', 'Caching and queues', 'State and sessions', 'Designing an AI system']],
    ['AI APIs and SDKs', ['OpenAI-compatible APIs', 'Anthropic, Gemini, Groq SDKs', 'Streaming responses', 'Rate limits and retries', 'API key safety']],
    ['Model Integration', ['Choosing a model', 'Structured outputs', 'Fallback models', 'Cost and latency tradeoffs', 'Integration patterns']],
    ['Prompt Engineering', ['Prompt structure', 'Few-shot prompting', 'Chain-of-thought', 'System prompts', 'Prompt versioning and testing']],
    ['Structured Outputs and Tool Calling', ['JSON schemas', 'Function calling', 'Tool definitions', 'Parsing and validation', 'Error handling']],
    ['AI Application Development', ['Building a chatbot', 'File upload + QA', 'Sessions and memory', 'UI for AI apps', 'End-to-end AI app']],
    // Generative AI 9-18
    ['Generative AI Fundamentals', ['Generative vs discriminative', 'Text, image and multimodal generation', 'Sampling: temperature, top-p', 'Hallucination basics']],
    ['Large Language Models', ['How LLMs work', 'Pretraining and alignment', 'Context windows', 'Choosing an LLM', 'LLM capabilities and limits']],
    ['Transformer Architecture', ['Attention deep dive', 'Encoder/decoder stacks', 'Positional encodings', 'Scaling laws', 'Reading the Attention paper']],
    ['Tokenization and Embeddings', ['BPE tokenization', 'Token counting and costs', 'Embedding models', 'Similarity and search']],
    ['LLM Inference', ['Decoding strategies', 'Streaming', 'Batching', 'Inference servers', 'Latency optimisation']],
    ['Fine-Tuning', ['When to fine-tune vs prompt', 'Dataset preparation', 'Training a fine-tune', 'Evaluating fine-tunes']],
    ['Parameter-Efficient Fine-Tuning', ['LoRA', 'QLoRA', 'Adapters', 'PEFT libraries', 'PEFT practice']],
    ['Quantization', ['INT8/INT4 quantization', 'GGUF formats', 'Quality vs size tradeoffs', 'Running models locally']],
    ['Model Serving', ['vLLM and Ollama', 'API servers for models', 'GPU sizing', 'Serving practice']],
    ['Open-Source Models', ['Llama, Qwen, Mistral', 'Hugging Face hub', 'Licences', 'Running open models locally']],
    // RAG 19-27
    ['Retrieval-Augmented Generation', ['Why RAG', 'RAG pipeline overview', 'Indexing and retrieval', 'Generation with context', 'RAG failure modes']],
    ['Vector Databases', ['Embeddings storage', 'Pinecone, Qdrant, pgvector', 'Index types', 'Choosing a vector DB']],
    ['Semantic Search', ['Embedding search', 'Similarity metrics', 'Hybrid retrieval intro', 'Search evaluation']],
    ['Hybrid Search', ['Keyword + vector', 'BM25', 'Fusion methods', 'Hybrid search practice']],
    ['Reranking', ['Cross-encoders', 'Reranking pipelines', 'Reranking evaluation', 'Cost tradeoffs']],
    ['Document Processing', ['PDF parsing', 'Tables and images', 'Metadata extraction', 'Document pipelines']],
    ['Chunking Strategies', ['Fixed vs semantic chunking', 'Overlap', 'Chunk size experiments', 'Chunking evaluation']],
    ['Knowledge Bases', ['Building a knowledge base', 'Updating and versioning', 'Access control', 'KB maintenance']],
    ['RAG Evaluation', ['Faithfulness', 'Context precision/recall', 'RAGAS', 'Building a RAG eval set']],
    // Agents 28-36
    ['AI Agent Architecture', ['What an agent is', 'Perceive–reason–act loop', 'Agent components', 'Agent frameworks overview']],
    ['Tool-Using Agents', ['Defining tools', 'Tool selection', 'Tool errors', 'Tool-use evaluation']],
    ['Agent Memory', ['Short-term memory', 'Long-term memory', 'Summarisation', 'Memory stores']],
    ['Multi-Agent Systems', ['Agent roles', 'Orchestration patterns', 'Communication', 'Multi-agent practice']],
    ['Agent Workflows', ['Sequential workflows', 'Parallel workflows', 'Human-in-the-loop', 'Workflow frameworks']],
    ['Function Calling', ['Function schemas', 'Parallel calls', 'Validation', 'Function-calling practice']],
    ['Planning and Reasoning', ['ReAct', 'Plan-and-execute', 'Self-reflection', 'Reasoning evaluation']],
    ['Agent Evaluation', ['Task success rates', 'Trajectory evaluation', 'Cost per task', 'Agent eval harness']],
    ['Agent Security', ['Prompt injection', 'Tool abuse', 'Data exfiltration', 'Guardrails for agents']],
    // Production AI 37-48
    ['FastAPI', ['FastAPI basics', 'Pydantic models', 'Async endpoints', 'Auth with FastAPI', 'Testing APIs']],
    ['Docker', ['Images and containers', 'Dockerfiles', 'Docker Compose', 'Shipping an AI app in Docker']],
    ['REST APIs', ['REST design', 'Status codes and errors', 'Pagination', 'API versioning', 'API docs']],
    ['Cloud Deployment', ['Cloud deployment options', 'Render, Fly.io, AWS', 'Environment variables', 'Deploying an AI app']],
    ['Model Serving', ['Serving patterns', 'Batch vs online', 'Model endpoints', 'Scaling serving']],
    ['Caching', ['Response caching', 'Embedding caching', 'Semantic caching', 'Cache invalidation']],
    ['Background Jobs', ['Queues and workers', 'Long-running AI jobs', 'Retries and idempotency', 'Job monitoring']],
    ['CI/CD', ['GitHub Actions', 'Testing in CI', 'Automated deploys', 'Preview environments']],
    ['AI Application Monitoring', ['Metrics that matter', 'Latency and cost dashboards', 'Error tracking', 'User feedback loops']],
    ['Logging and Observability', ['Structured logging', 'Tracing LLM calls', 'Token usage tracking', 'Observability tools']],
    ['Latency and Cost Optimization', ['Model selection', 'Caching strategies', 'Prompt compression', 'Cost dashboards']],
    ['Scalability and Reliability', ['Horizontal scaling', 'Load balancing', 'Graceful degradation', 'Reliability patterns']],
    // Eval & Safety 49-56
    ['LLM Evaluation', ['Eval datasets', 'Human vs automated eval', 'LLM-as-judge', 'Eval harnesses']],
    ['Hallucination Detection', ['Why models hallucinate', 'Grounding checks', 'Citation verification', 'Detection techniques']],
    ['Benchmarking', ['Common benchmarks', 'Running benchmarks', 'Benchmark limitations', 'Custom benchmarks']],
    ['Guardrails', ['Input/output guardrails', 'Content filtering', 'PII redaction', 'Guardrail libraries']],
    ['Prompt Injection Defense', ['Injection attacks', 'Indirect injection', 'Defence patterns', 'Testing defences']],
    ['Data Privacy', ['PII in prompts', 'Data retention', 'Regional regulations', 'Privacy-preserving design']],
    ['Responsible AI', ['Bias and fairness', 'Transparency', 'User consent', 'Responsible AI checklists']],
    ['AI Governance', ['Model inventories', 'Risk assessment', 'Audit trails', 'Governance frameworks']],
  ], 'F', 'Advanced', 30, 4, (i) => (i === 0 ? ['A-03', 'D-01'] : i < 8 ? ['F-01'] : i < 18 ? ['F-01', 'E-11'] : i < 27 ? ['F-10', 'F-12'] : i < 36 ? ['F-01', 'F-07'] : i < 48 ? ['F-01', 'F-08'] : ['F-01', 'F-10']), D, O),
}

/* ---------------- TRACK G — Data Engineering ---------------- */
const trackG: Track = {
  id: 'G', label: 'Track G', title: 'Data Engineering',
  description: 'Pipelines, warehouses and lakehouses: moving and preparing data reliably at scale.',
  priority: 5,
  courses: group([
    ['Data Engineering Fundamentals', ['What data engineering is', 'Batch vs streaming', 'Data lifecycle', 'DE vs DS vs ML roles']],
    ['ETL and ELT', ['Extract, transform, load', 'ELT patterns', 'Staging layers', 'Idempotent loads']],
    ['Data Pipelines', ['Pipeline design', 'Scheduling', 'Backfills', 'Pipeline testing']],
    ['Apache Airflow', ['DAGs', 'Operators and tasks', 'Scheduling and retries', 'Airflow practice']],
    ['Apache Spark', ['RDDs and DataFrames', 'Spark SQL', 'Spark jobs', 'Spark optimisation']],
    ['Kafka Fundamentals', ['Topics and partitions', 'Producers and consumers', 'Stream processing intro', 'Kafka practice']],
    ['Data Warehousing', ['Star and snowflake schemas', 'Facts and dimensions', 'Slowly changing dimensions', 'Warehouse design']],
    ['Data Lakes', ['Lake concepts', 'File formats (Parquet)', 'Partitioning', 'Lake organisation']],
    ['Lakehouse Architecture', ['Lakehouse concepts', 'Delta Lake', 'Lakehouse vs warehouse', 'Lakehouse practice']],
    ['dbt', ['dbt models', 'Tests in dbt', 'Documentation', 'dbt project practice']],
    ['Data Quality', ['Quality dimensions', 'Validation checks', 'Great Expectations', 'Quality monitoring']],
    ['Pipeline Monitoring', ['Pipeline metrics', 'Alerting', 'Lineage', 'Incident handling']],
    ['Distributed Data Processing', ['Distributed concepts', 'Partitioning strategies', 'Fault tolerance', 'Scaling pipelines']],
  ], 'G', 'Advanced', 35, 5, (i) => (i === 0 ? ['A-07', 'C-04'] : ['G-01']), D, O),
}

/* ---------------- TRACK H — Cloud and MLOps ---------------- */
const trackH: Track = {
  id: 'H', label: 'Track H', title: 'Cloud and MLOps',
  description: 'Cloud and production ML. Pick ONE primary cloud provider (AWS, Azure or GCP) in Settings — the others are optional, not required.',
  priority: 5,
  courses: group([
    ['Cloud Computing Fundamentals', ['Cloud service models', 'Regions and zones', 'Pricing basics', 'Shared responsibility']],
    ['AWS, Azure or Google Cloud', ['Primary provider deep dive', 'Core services map', 'Provider console practice', 'Comparing providers honestly']],
    ['Cloud Storage', ['Object storage', 'Storage classes', 'Versioning', 'Storage practice']],
    ['Cloud Databases', ['Managed SQL', 'NoSQL options', 'Backups', 'Choosing a database']],
    ['Cloud Compute', ['VMs and containers', 'Serverless', 'Autoscaling', 'Compute practice']],
    ['Docker', ['Containers for ML', 'Multi-stage builds', 'Registries', 'Docker in ML pipelines']],
    ['Kubernetes Fundamentals', ['Pods and deployments', 'Services', 'ConfigMaps and secrets', 'K8s practice']],
    ['MLflow', ['Experiment tracking', 'Runs and metrics', 'Model registry', 'MLflow practice']],
    ['Experiment Tracking', ['Tracking discipline', 'Comparing runs', 'Reproducibility', 'Tracking tools']],
    ['Model Registry', ['Model versions', 'Staging vs production', 'Approval flows', 'Registry practice']],
    ['Model Deployment', ['Deployment patterns', 'Shadow and canary', 'Rollback', 'Deployment practice']],
    ['Model Monitoring', ['Drift detection', 'Performance monitoring', 'Alerts', 'Monitoring dashboards']],
    ['Model Drift', ['Data drift', 'Concept drift', 'Drift metrics', 'Responding to drift']],
    ['Model Retraining', ['Retraining triggers', 'Automated retraining', 'Validation gates', 'Retraining practice']],
    ['MLOps Pipelines', ['End-to-end MLOps', 'CI/CD for ML', 'Feature stores', 'MLOps case study']],
    ['Production ML Systems', ['Designing production ML', 'Reliability', 'Cost management', 'Production ML review']],
  ], 'H', 'Advanced', 35, 5, (i) => (i === 0 ? [] : i === 1 ? ['H-01'] : ['H-01', 'F-38']), D, O),
}

/* ---------------- TRACK I — Advanced AI and Research ---------------- */
const trackI: Track = {
  id: 'I', label: 'Track I', title: 'Advanced AI and Research',
  description: 'Research-level AI: advanced architectures, multimodal systems, reproduction and experimental design.',
  priority: 6,
  courses: group([
    ['Advanced Neural Networks', ['Modern architectures', 'Normalization advances', 'Regularisation advances', 'Architecture search']],
    ['Advanced Transformer Architectures', ['Efficient attention', 'Long-context models', 'Mixture of experts', 'Architecture papers']],
    ['Multimodal AI', ['Vision-language models', 'Cross-modal embeddings', 'Multimodal applications', 'Multimodal practice']],
    ['Computer Vision', ['Image models', 'Object detection', 'Segmentation', 'Vision transformers']],
    ['Natural Language Processing', ['Modern NLP', 'Text classification', 'Sequence labelling', 'NLP evaluation']],
    ['Speech AI', ['ASR basics', 'TTS basics', 'Speech models', 'Speech applications']],
    ['Fine-Tuning Research', ['Full vs parameter-efficient', 'Instruction tuning', 'RLHF basics', 'Fine-tuning papers']],
    ['Model Optimization', ['Pruning', 'Distillation', 'Quantization research', 'Inference optimisation']],
    ['Distributed AI Systems', ['Data parallelism', 'Model parallelism', 'Distributed training', 'Scaling practice']],
    ['AI Research Methodology', ['Formulating research questions', 'Literature review', 'Baselines', 'Reproducibility']],
    ['Reading Research Papers', ['How to read a paper', 'Abstract → method → results', 'Critical reading', 'Paper notes system']],
    ['Reproducing Research Results', ['Reproduction workflow', 'Matching baselines', 'Reporting differences', 'Reproduction project']],
    ['Experimental Design', ['Hypotheses', 'Controls', 'Ablations', 'Statistical rigour']],
    ['Advanced AI System Design', ['Designing large AI systems', 'Tradeoffs', 'System design interviews', 'Capstone design']],
  ], 'I', 'Advanced', 40, 6, (i) => (i === 0 ? ['E-11', 'F-11'] : ['I-01']), D, O),
}

export const TRACKS: Track[] = [trackA, trackB, trackC, trackD, trackE, trackF, trackG, trackH, trackI]
export const ALL_COURSES: Course[] = TRACKS.flatMap((t) => t.courses)
export const courseById = (id: string): Course | undefined => ALL_COURSES.find((c) => c.id === id)
export const trackById = (id: string): Track | undefined => TRACKS.find((t) => t.id === id)

/** Priority engine: P1..P6 with the strategy "DS is foundation, AI Engineering is specialization". */
export const PRIORITIES: { level: Priority; name: string; description: string }[] = [
  { level: 1, name: 'BSc + CS fundamentals', description: 'Degree subjects and computer science foundations (Track A).' },
  { level: 2, name: 'Python, maths, stats, SQL, DS foundations', description: 'Tracks B and C — the base everything else stands on.' },
  { level: 3, name: 'Machine learning and deep learning', description: 'Tracks D and E.' },
  { level: 4, name: 'AI engineering, GenAI, LLMs, RAG, agents', description: 'Track F — the primary specialization.' },
  { level: 5, name: 'Cloud, data engineering, MLOps, production', description: 'Tracks G and H.' },
  { level: 6, name: 'Advanced AI research and specialization', description: 'Track I.' },
]

/** Canonical dependency chains for the prerequisite engine. */
export const DEPENDENCY_CHAINS: { name: string; chain: string[] }[] = [
  { name: 'Python → AI Engineering', chain: ['A-03', 'C-02', 'C-03', 'C-04', 'C-06', 'D-01', 'E-01', 'F-10', 'F-01'] },
  { name: 'Mathematics → ML', chain: ['B-01', 'B-02', 'B-03', 'B-04', 'B-06', 'D-01'] },
  { name: 'Programming → Production AI', chain: ['A-03', 'A-05', 'A-11', 'F-37', 'F-08', 'F-40'] },
]

/** Career timeline — dates are goals, not guarantees. */
export const CAREER_TIMELINE = [
  { period: '2026–2027', title: 'Foundations', items: ['Programming and mathematics foundations', 'Python, SQL and CS fundamentals', 'Complete university subjects properly'] },
  { period: '2027–2028', title: 'Data Science + ML', items: ['Proficient in Data Science', 'Statistics and machine learning', 'Analytical and ML projects'] },
  { period: '2028–2029', title: 'Deep Learning + AI Engineering', items: ['Deep learning and AI engineering', 'LLM, RAG and agent applications', 'APIs, Docker and cloud deployment'] },
  { period: '2029–2030', title: 'Production AI + Interviews', items: ['Production-ready AI projects', 'System design, evaluation, MLOps', 'Internships and interview preparation'] },
  { period: '2030 onward', title: 'Professional AI Engineer', items: ['Target professional AI engineering roles', 'Build real-world experience', 'Progress to advanced responsibilities'] },
  { period: '2035', title: 'Senior AI Engineer / AI specialist', items: ['Long-term target: senior AI engineering', 'Deep specialization and technical leadership'] },
]

export const SKILL_CATEGORIES = ['Programming', 'Mathematics', 'Data Science', 'Machine Learning', 'Deep Learning', 'Generative AI', 'AI Engineering', 'Data Engineering', 'Cloud', 'MLOps', 'Software Engineering', 'System Design', 'Communication', 'Problem Solving']

export const CAREER_ROLES = [
  { role: 'Data Analyst', requiredSkills: ['SQL', 'Python', 'Statistics', 'Power BI', 'Communication'], readinessNote: 'Needs SQL + Python + BI + a dashboard portfolio.' },
  { role: 'Data Scientist', requiredSkills: ['Python', 'Statistics', 'Machine Learning', 'SQL', 'Communication'], readinessNote: 'Needs ML projects with proper evaluation and error analysis.' },
  { role: 'Machine Learning Engineer', requiredSkills: ['Machine Learning', 'Python', 'Docker', 'MLOps', 'System Design'], readinessNote: 'Needs deployed ML systems, not just notebooks.' },
  { role: 'AI Engineer', requiredSkills: ['AI Engineering', 'Generative AI', 'Python', 'System Design', 'Communication'], readinessNote: 'Needs shipped LLM/RAG/agent applications with evaluation.' },
  { role: 'Senior AI Engineer', requiredSkills: ['AI Engineering', 'System Design', 'MLOps', 'Communication', 'Problem Solving'], readinessNote: 'Requires real professional experience — never granted by courses alone.' },
]

export const PROJECT_TEMPLATES: { courseId: string; name: string; problem: string; stack: string }[] = [
  { courseId: 'A-03', name: 'Python Calculator & File Processor', problem: 'Build a calculator and a script that processes files automatically.', stack: 'Python' },
  { courseId: 'C-06', name: 'Sales Analysis EDA', problem: 'Analyse a sales dataset end to end and present findings.', stack: 'Python, Pandas, Matplotlib' },
  { courseId: 'C-06', name: 'Student Performance Analysis', problem: 'Explore student performance data and find what drives results.', stack: 'Python, Pandas, Seaborn' },
  { courseId: 'D-18', name: 'House Price Prediction', problem: 'Predict house prices with a validated regression model.', stack: 'Python, scikit-learn' },
  { courseId: 'D-18', name: 'Customer Churn Prediction', problem: 'Predict which customers will churn and explain why.', stack: 'Python, scikit-learn, XGBoost' },
  { courseId: 'D-18', name: 'Fraud Detection', problem: 'Detect fraudulent transactions on imbalanced data.', stack: 'Python, scikit-learn' },
  { courseId: 'E-16', name: 'Handwritten Digit Recognition', problem: 'Classify MNIST digits with a neural network.', stack: 'PyTorch' },
  { courseId: 'E-16', name: 'Image Classification', problem: 'Classify images with a CNN and evaluate errors.', stack: 'PyTorch' },
  { courseId: 'F-19', name: 'PDF Question-Answering Assistant', problem: 'Ask questions over PDFs with grounded, cited answers.', stack: 'Python, FastAPI, RAG, pgvector' },
  { courseId: 'F-19', name: 'AI Research Assistant', problem: 'Search, summarise and question research papers.', stack: 'Python, RAG, LLM API' },
  { courseId: 'F-28', name: 'AI Customer Support Agent', problem: 'An agent that answers support questions using tools and a knowledge base.', stack: 'Python, LLM API, FastAPI' },
  { courseId: 'F-37', name: 'Production AI Application', problem: 'Deploy an AI app with auth, database, APIs, logging, evaluation and monitoring.', stack: 'Python, FastAPI, Docker, Supabase, Cloudflare' },
]

export const TOTAL_COURSES = ALL_COURSES.length
export const TOTAL_LESSONS = ALL_COURSES.reduce((n, c) => n + c.topics.length, 0)
