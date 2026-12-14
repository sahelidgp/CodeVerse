import axios from "axios";

// OneCompiler specific language names and file extensions
const LANGUAGE_MAP = {
  javascript: "nodejs",
  python: "python",
  java: "java",
  cpp: "cpp",
  "c++": "cpp",
  c: "c",
};

const FILE_NAME_MAP = {
  javascript: "index.js",
  python: "index.py",
  java: "Main.java",
  cpp: "main.cpp",
  "c++": "main.cpp",
  c: "main.c",
};

export const executeCode = async (language, sourceCode, stdin = "") => {
  if (!sourceCode || !sourceCode.trim()) {
    return {
      success: false,
      output: "Editor is empty. Write some code before running.",
    };
  }

  const normalizedLang = language.toLowerCase();

  const options = {
    method: "POST",
    url: "https://onecompiler-apis.p.rapidapi.com/api/v1/run",
    headers: {
      "Content-Type": "application/json",
      "X-RapidAPI-Key": import.meta.env.VITE_RAPIDAPI_KEY,
      "X-RapidAPI-Host": "onecompiler-apis.p.rapidapi.com",
    },
    data: {
      language: LANGUAGE_MAP[normalizedLang],
      stdin: stdin || "",
      files: [
        {
          name: FILE_NAME_MAP[normalizedLang] || "index.txt",
          content: sourceCode,
        },
      ],
    },
  };

  try {
    const response = await axios.request(options);
    const data = response.data;

    // OneCompiler puts crash logs in 'exception' or syntax errors in 'stderr'
    const hasError = data.stderr || data.exception;
    const output = data.exception || data.stderr || data.stdout;

    return {
      success: !hasError,
      output: output ? output.trim() : "Program finished with no output.",
    };
  } catch (error) {
    console.error("OneCompiler Execution Error:", error);
    return {
      success: false,
      output: "Execution failed. The compiler server is temporarily unreachable.",
    };
  }
};
