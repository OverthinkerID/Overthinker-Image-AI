const counters = {
  httpRequestsTotal: 0,
  httpRequestsErrorsTotal: 0,
  httpDurationSumMs: 0,
};

export function recordHttpMetric(statusCode: number, durationMs: number): void {
  counters.httpRequestsTotal += 1;
  if (statusCode >= 400) {
    counters.httpRequestsErrorsTotal += 1;
  }
  counters.httpDurationSumMs += Math.max(0, durationMs);
}

export function getMetricsSnapshot() {
  const avgDurationMs =
    counters.httpRequestsTotal > 0
      ? Number((counters.httpDurationSumMs / counters.httpRequestsTotal).toFixed(2))
      : 0;
  const mem = process.memoryUsage();
  return {
    httpRequestsTotal: counters.httpRequestsTotal,
    httpRequestsErrorsTotal: counters.httpRequestsErrorsTotal,
    httpDurationAvgMs: avgDurationMs,
    processResidentMemoryBytes: mem.rss,
    nodejsHeapUsedBytes: mem.heapUsed,
    processUptimeSeconds: Math.round(process.uptime()),
  };
}

export function formatPrometheusMetrics(): string {
  const snap = getMetricsSnapshot();
  return [
    '# HELP oia_http_requests_total Total number of HTTP requests handled',
    '# TYPE oia_http_requests_total counter',
    `oia_http_requests_total ${snap.httpRequestsTotal}`,
    '# HELP oia_http_requests_errors_total Total number of HTTP 4xx/5xx responses',
    '# TYPE oia_http_requests_errors_total counter',
    `oia_http_requests_errors_total ${snap.httpRequestsErrorsTotal}`,
    '# HELP oia_http_request_duration_ms_avg Average HTTP request duration in milliseconds',
    '# TYPE oia_http_request_duration_ms_avg gauge',
    `oia_http_request_duration_ms_avg ${snap.httpDurationAvgMs}`,
    '# HELP process_resident_memory_bytes Resident memory size in bytes',
    '# TYPE process_resident_memory_bytes gauge',
    `process_resident_memory_bytes ${snap.processResidentMemoryBytes}`,
    '# HELP nodejs_heap_used_bytes Node.js heap used in bytes',
    '# TYPE nodejs_heap_used_bytes gauge',
    `nodejs_heap_used_bytes ${snap.nodejsHeapUsedBytes}`,
    '# HELP process_uptime_seconds Process uptime in seconds',
    '# TYPE process_uptime_seconds gauge',
    `process_uptime_seconds ${snap.processUptimeSeconds}`,
    '',
  ].join('\n');
}
