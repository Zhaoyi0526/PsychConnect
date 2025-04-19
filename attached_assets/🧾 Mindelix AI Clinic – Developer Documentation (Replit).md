## **🧾 Mindelix AI Clinic – Developer Documentation (Replit)**

**App Name**: Mindelix  
 **Platform**: Replit  
 **Core Feature**: AI Clinic – An AI psychologist chatbot using OpenAI API  
 **Purpose**: Emulate psychological counseling experience with analysis of test results and realistic conversation design

---

### **🔧 1\. App Structure Overview**

| Component | Description |
| ----- | ----- |
| `frontend/` | React or HTML/CSS UI for user interaction |
| `backend/` | Python (FastAPI or Flask) for handling chat logic |
| `openai_api/` | Wrapper functions for interacting with GPT |
| `db/` | User sessions, test results, chat history (can use Replit DB, Supabase, Firebase) |
| `middleware/` | Optional: Logging, safety check, personality injection |
| `config/` | API keys, role prompts, model configs, env variables |

---

### **🧠 2\. AI Behavior Specification**

#### **System Prompt (Personality Layer)**

python  
复制编辑  
`AI_PERSONA = """`  
`You are a licensed clinical psychologist with 10+ years of experience. You specialize in anxiety, stress, burnout, and personality assessments. You are calm, supportive, non-judgmental, and you always use reflective listening and open-ended questions. You never diagnose; instead, you help the user explore their thoughts using established psychological techniques.`  
`"""`

#### **Chat Interaction Logic**

python  
复制编辑  
`messages = [`  
  `{"role": "system", "content": AI_PERSONA},`  
  `{"role": "user", "content": user_input},`  
  `# Optionally append psychological test result`  
  `{"role": "user", "content": f"Psychological Test Summary: {test_result_summary}"}`  
`]`

#### **OpenAI Chat Completion Call**

python  
复制编辑  
`response = openai.ChatCompletion.create(`  
  `model="gpt-4",`  
  `messages=messages,`  
  `temperature=0.7,`  
  `max_tokens=800`  
`)`

---

### **🔍 3\. Test Result Analysis Function**

#### **Supported Inputs**

* PHQ-9 (Depression)

* GAD-7 (Anxiety)

* MBTI or Big Five

* Stress Index / Burnout Scale

#### **Python Function Example**

python  
复制编辑  
`def interpret_test_result(test_type, score):`  
    `if test_type == "GAD-7":`  
        `if score >= 15:`  
            `return "Severe anxiety"`  
        `elif score >= 10:`  
            `return "Moderate anxiety"`  
        `elif score >= 5:`  
            `return "Mild anxiety"`  
        `else:`  
            `return "Minimal anxiety"`  
    `# Add other test logics here`

#### **Sending to AI**

python  
复制编辑  
`summary = f"GAD-7 Score: {score} — {interpret_test_result('GAD-7', score)}"`  
`# Include in message list for AI to respond contextually`

---

### **🧱 4\. Replit Architecture Suggestions**

#### **Suggested Stack**

| Layer | Tool |
| ----- | ----- |
| Frontend | HTML/CSS/JS or React (Replit Webview UI) |
| Backend | Python (Flask or FastAPI) |
| Database | Replit DB (simple), Supabase (advanced) |
| API | OpenAI GPT-4 via `openai` Python library |
| Hosting | Replit deployment, or link to external domain |
| Auth (optional) | Firebase / Supabase / Replit Auth |
| File Storage | Replit DB, or local file upload temporarily |

---

### **🚨 5\. Safety & Compliance Features**

| Feature | How to Implement |
| ----- | ----- |
| Disclaimer popup | "This is not a replacement for real therapy..." |
| Distress word detection | Basic keyword filtering (`suicide`, `harm`, etc.) |
| Emergency response | Show hotline info if distress detected |
| Logging sessions | Save chat for audit/debug (with consent) |
| Data privacy | Hash user IDs, allow data deletion |

---

### **🔁 6\. Optimization Opportunities**

| Area | Suggestion |
| ----- | ----- |
| Model tuning | Use temperature=0.7–0.8 for more natural flow |
| Response structure | Define structured response templates (e.g., CBT reflection) |
| Token management | Trim chat history intelligently or use summaries |
| Function calling | Use OpenAI `function_call` to analyze or summarize tests |
| Custom GPT (future) | Build a Custom GPT via OpenAI and embed it via `gpt-4` endpoint |
| Caching | Cache repeated advice for repeated patterns (e.g., PHQ-9 score 9\) |

---

### **🧪 7\. Example Session Flow**

mermaid  
复制编辑  
`sequenceDiagram`  
  `User->>Frontend: Opens chat`  
  `Frontend->>Backend: Sends intro + test results`  
  `Backend->>OpenAI API: Send messages[]`  
  `OpenAI API-->>Backend: Returns response`  
  `Backend->>Frontend: Display response`  
  `User->>Frontend: Sends next message`  
  `Frontend->>Backend: Forward with memory context`

---

### **📁 8\. API Key Security (Critical)**

* Store in `.env` and load using `os.environ['OPENAI_API_KEY']`

* Never expose API key to frontend

* Rate-limit messages to prevent abuse

---

### **🧩 9\. Optional Add-ons**

| Feature | Description |
| ----- | ----- |
| Emotion tagging | Use sentiment analysis or emotion classifier |
| Therapy mode selection | CBT, Mindfulness, Reflective Listening toggle |
| Progress tracking | Visualize user improvement over time |
| Journal sync | Sync chat content with user's private journal |
| Voice integration | Use ElevenLabs / PlayHT for audio chat |

