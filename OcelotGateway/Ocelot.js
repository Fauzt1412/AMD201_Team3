{
    "GlobalConfiguration": {
        "BaseUrl" : "https://localhost:8888"
    },
    "Routes" : [
        {
            "UpstreamPathTemplate": "/gateway/urls",
            "UpstreamHttpMethod": ["Get"],
            "DownstreamPathTemplate": "/api/URLs",
            "DownstreamScheme": "https",
            "DownstreamHostAndPorts": [
                {
                    "Host": "localhost",
                    "Port": 5080
                }
            ],
            "RateLimitOptions": {
                "EnableRateLimiting": true,
                "Period": "5s",
                "PeriodTimespan": 1,
                "Limit": 5,
                "QuotaExceededMessage": "Too Many Requests",
                "HttpStatusCode": 429
            },
            "FileCacheOptions": {
                "TtlSeconds": 15
            }
        },
        {
            "UpstreamPathTemplate": "/gateway/urls/user",
            "UpstreamHttpMethod": ["Get"],
            "DownstreamPathTemplate": "/api/URLs/user",
            "DownstreamScheme": "https",
            "DownstreamHostAndPorts": [
                {
                    "Host": "localhost",
                    "Port": 5080
                }
            ],
            "RateLimitOptions": {
                "EnableRateLimiting": true,
                "Period": "5s",
                "PeriodTimespan": 1,
                "Limit": 5,
                "QuotaExceededMessage": "Too Many Requests",
                "HttpStatusCode": 429
            },
            "FileCacheOptions": {
                "TtlSeconds": 15
            }
        },
        {
            "UpstreamPathTemplate": "/gateway/urls",
            "UpstreamHttpMethod": ["Post"],
            "DownstreamPathTemplate": "/api/URLs",
            "DownstreamScheme": "https",
            "DownstreamHostAndPorts": [
                {
                    "Host": "localhost",
                    "Port": 5080
                }
            ],
            "RateLimitOptions": {
                "EnableRateLimiting": true,
                "Period": "5s",
                "PeriodTimespan": 1,
                "Limit": 5,
                "QuotaExceededMessage": "Too Many Requests",
                "HttpStatusCode": 429
            },
            "FileCacheOptions": {
                "TtlSeconds": 15
            }
        },
        {
            "UpstreamPathTemplate": "/gateway/urls/custom",
            "UpstreamHttpMethod": ["Get"],
            "DownstreamPathTemplate": "/api/URLs/custom",
            "DownstreamScheme": "https",
            "DownstreamHostAndPorts": [
                {
                    "Host": "localhost",
                    "Port": 5080
                }
            ],
            "RateLimitOptions": {
                "EnableRateLimiting": true,
                "Period": "5s",
                "PeriodTimespan": 1,
                "Limit": 5,
                "QuotaExceededMessage": "Too Many Requests",
                "HttpStatusCode": 429
            },
            "FileCacheOptions": {
                "TtlSeconds": 15
            }
        },
        {
            "UpstreamPathTemplate": "/gateway/urls/redirect/{shortCode}",
            "UpstreamHttpMethod": ["Get"],
            "DownstreamPathTemplate": "/api/URLs/redirect/{shortCode}",
            "DownstreamScheme": "https",
            "DownstreamHostAndPorts": [
                {
                    "Host": "localhost",
                    "Port": 5080
                }
            ],
            "RateLimitOptions": {
                "EnableRateLimiting": true,
                "Period": "5s",
                "PeriodTimespan": 1,
                "Limit": 5,
                "QuotaExceededMessage": "Too Many Requests",
                "HttpStatusCode": 429
            },
            "FileCacheOptions": {
                "TtlSeconds": 15
            }
        },
        {
            "UpstreamPathTemplate": "/gateway/urls/{id}",
            "UpstreamHttpMethod": ["Delete"],
            "DownstreamPathTemplate": "/api/URLs/{id}",
            "DownstreamScheme": "https",
            "DownstreamHostAndPorts": [
                {
                    "Host": "localhost",
                    "Port": 5080
                }
            ],
            "RateLimitOptions": {
                "EnableRateLimiting": true,
                "Period": "5s",
                "PeriodTimespan": 1,
                "Limit": 5,
                "QuotaExceededMessage": "Too Many Requests",
                "HttpStatusCode": 429
            },
            "FileCacheOptions": {
                "TtlSeconds": 15
            }
        },
        {
            "UpstreamPathTemplate": "/gateway/register",
            "UpstreamHttpMethod": ["Post"],
            "DownstreamPathTemplate": "/api/Auth/register",
            "DownstreamScheme": "https",
            "DownstreamHostAndPorts": [
                {
                    "Host": "localhost",
                    "Port": 7100
                }
            ],
            "RateLimitOptions": {
                "EnableRateLimiting": true,
                "Period": "5s",
                "PeriodTimespan": 1,
                "Limit": 5,
                "QuotaExceededMessage": "Too Many Requests",
                "HttpStatusCode": 429
            },
            "FileCacheOptions": {
                "TtlSeconds": 15
            }
        },
        {
            "UpstreamPathTemplate": "/gateway/login",
            "UpstreamHttpMethod": ["Post"],
            "DownstreamPathTemplate": "/api/Auth/login",
            "DownstreamScheme": "https",
            "DownstreamHostAndPorts": [
                {
                    "Host": "localhost",
                    "Port": 7100
                }
            ],
            "RateLimitOptions": {
                "EnableRateLimiting": true,
                "Period": "5s",
                "PeriodTimespan": 1,
                "Limit": 5,
                "QuotaExceededMessage": "Too Many Requests",
                "HttpStatusCode": 429
            },
            "FileCacheOptions": {
                "TtlSeconds": 15
            }
        },
        {
            "UpstreamPathTemplate": "/gateway/logout",
            "UpstreamHttpMethod": ["Post"],
            "DownstreamPathTemplate": "/api/Auth/logout",
            "DownstreamScheme": "https",
            "DownstreamHostAndPorts": [
                {
                    "Host": "localhost",
                    "Port": 7100
                }
            ],
            "RateLimitOptions": {
                "EnableRateLimiting": true,
                "Period": "5s",
                "PeriodTimespan": 1,
                "Limit": 5,
                "QuotaExceededMessage": "Too Many Requests",
                "HttpStatusCode": 429
            },
            "FileCacheOptions": {
                "TtlSeconds": 15
            }
        },
        {
            "UpstreamPathTemplate": "/gateway/urls/lookup/{shortCode}",
            "UpstreamHttpMethod": ["Get"],
            "DownstreamPathTemplate": "/api/URLs/lookup/{shortCode}",
            "DownstreamScheme": "https",
            "DownstreamHostAndPorts": [
                {
                    "Host": "localhost",
                    "Port": 5080
                }
            ],
            "RateLimitOptions": {
                "EnableRateLimiting": true,
                "Period": "5s",
                "PeriodTimespan": 1,
                "Limit": 10,
                "QuotaExceededMessage": "Too Many Requests",
                "HttpStatusCode": 429
            },
            "FileCacheOptions": {
                "TtlSeconds": 5
            }
        }
    ]
}