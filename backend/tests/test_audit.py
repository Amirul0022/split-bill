from audit_log.tracker import LogEntry, MemoryLogTracker

def test_tracker():
    tracker = MemoryLogTracker()
    for status in (200, 200, 404, 500):
        tracker.record_log(LogEntry("127.0.0.1", "/x", status))
    assert tracker.get_frequency_by_status() == {200: 2, 404: 1, 500: 1}
    assert tracker.total == 4
    assert len(tracker.unique_ips) == 1
    assert tracker.endpoints[404] == ["/x"]
