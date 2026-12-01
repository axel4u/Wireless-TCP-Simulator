"""Reusable simulation service, extracted from the original dashboard."""
from __future__ import annotations
import math
from simulator.adaptive_policy import AdaptiveRecoveryPolicy, LinkMetrics
from simulator.burst_loss import GilbertElliottLoss
from simulator.shared_burst_trace import SharedBurstLossTrace
from simulator.channel import WirelessChannel
from simulator.event_scheduler import EventScheduler
from simulator.loss_trace import SharedLossTrace
from simulator.receiver import Receiver
from simulator.sender import Sender


def run_simulation(
    scenario: str,
    *,
    packets: int,
    loss: float,
    delay_ms: float,
    rto_ms: float,
    seed: int,
    signal_dbm: float,
    queue_delay_ms: float,
    loss_mode: str = "shared",
    channel_model: str = "independent",
    good_to_bad_probability: float = 0.02,
    bad_to_good_probability: float = 0.25,
    good_state_loss_probability: float = 0.01,
    bad_state_loss_probability: float = 0.80,
    burst_trace_mode: str = "shared-time",
) -> dict:
    """Run one simulation and return metrics plus time-series data."""
    scheduler = EventScheduler()
    trace = SharedLossTrace(loss, seed=seed) if loss_mode == "shared" and channel_model == "independent" else None
    burst_model = GilbertElliottLoss(
        good_to_bad_probability=good_to_bad_probability,
        bad_to_good_probability=bad_to_good_probability,
        good_state_loss_probability=good_state_loss_probability,
        bad_state_loss_probability=bad_state_loss_probability,
        seed=seed,
    ) if channel_model == "burst" and burst_trace_mode == "sequential" else None
    shared_burst_trace = SharedBurstLossTrace(
        good_to_bad_probability=good_to_bad_probability,
        bad_to_good_probability=bad_to_good_probability,
        good_state_loss_probability=good_state_loss_probability,
        bad_state_loss_probability=bad_state_loss_probability,
        seed=seed,
    ) if channel_model == "burst" and burst_trace_mode == "shared-time" else None
    burst_stats = shared_burst_trace or burst_model
    channel = WirelessChannel(
        scheduler,
        loss_probability=loss,
        delay_ms=delay_ms,
        seed=seed,
        loss_trace=trace,
        burst_loss_model=burst_model,
        shared_burst_trace=shared_burst_trace,
    )
    receiver = Receiver(channel)

    policy = None
    if scenario != "baseline":
        policy = AdaptiveRecoveryPolicy(
            LinkMetrics(
                signal_strength_dbm=signal_dbm,
                queue_delay_ms=queue_delay_ms,
            )
        )

    sender = Sender(
        channel,
        receiver,
        scheduler,
        retransmission_timeout_ms=rto_ms,
        adaptive_policy=policy,
    )
    sender.send_batch(packets)
    error = ""
    try:
        scheduler.run()
    except RuntimeError as exc:
        error = str(exc)

    completed = sender.is_complete and not sender.failed and not error
    elapsed_ms = scheduler.now_ms if completed else math.nan
    goodput_mbps = (
        receiver.delivered_count * 1000 * 8 / (elapsed_ms * 1000)
        if completed and elapsed_ms > 0
        else math.nan
    )

    return {
        "scenario": scenario,
        "packets_configured": packets,
        "packets_delivered": receiver.delivered_count,
        "unique_packets_acked": sender.unique_acked_count,
        "delivery_success": completed,
        "completion_time_ms": elapsed_ms,
        "goodput_mbps": goodput_mbps,
        "retransmissions": sender.retransmission_count,
        "timeouts": sender.timeout_count,
        "packets_dropped": channel.dropped_count,
        "transmission_attempts": channel.sent_count,
        "measured_loss_rate_pct": 100.0 * channel.dropped_count / channel.sent_count if channel.sent_count else 0.0,
        "good_state_occupancy_pct": 100.0 * burst_stats.good_state_attempts / burst_stats.attempt_count if burst_stats and burst_stats.attempt_count else None,
        "bad_state_occupancy_pct": 100.0 * burst_stats.bad_state_attempts / burst_stats.attempt_count if burst_stats and burst_stats.attempt_count else None,
        "final_cwnd_packets": sender.cwnd_packets,
        "final_ssthresh_packets": sender.ssthresh_packets,
        "wireless_recoveries": sender.wireless_recovery_count,
        "congestion_recoveries": sender.congestion_recovery_count,
        "window_history": sender.window_history,
        "adaptive_decisions": sender.adaptive_decisions,
        "channel_events": channel.events,
        "channel_transmission_records": channel.transmission_records,
        "error": error,
    }


