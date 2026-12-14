export function isAllowedPath(filePath, allowedPatterns) {
  const file = filePath.replaceAll("\\", "/").replace(/^\.\//, "");
  return allowedPatterns.some((rawPattern) => {
    const pattern = rawPattern.trim().replaceAll("\\", "/").replace(/^\.\//, "");
    if (!pattern || pattern.startsWith("/") || pattern.split("/").includes("..")) return false;
    if (pattern === file) return true;
    if (pattern === "**" || pattern === "**/*") return false;
    if (pattern.endsWith("/**")) return file.startsWith(pattern.slice(0, -2));
    if (pattern.endsWith("/")) return file.startsWith(pattern);
    if (pattern.includes("*")) {
      const escaped = pattern
        .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
        .replaceAll("**", "\u0000")
        .replaceAll("*", "[^/]*")
        .replaceAll("\u0000", ".*");
      return new RegExp("^" + escaped + "$").test(file);
    }
    return false;
  });
}
