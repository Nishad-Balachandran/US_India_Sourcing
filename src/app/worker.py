from __future__ import annotations

from redis import Redis
from rq import Worker

from app.core.queue import redis_url


def main() -> None:
    conn = Redis.from_url(redis_url())
    worker = Worker(["workflow"], connection=conn)
    worker.work()


if __name__ == "__main__":
    main()
