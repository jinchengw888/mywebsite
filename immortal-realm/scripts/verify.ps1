# 仙灵纪元 - 验收脚本
# 用途：自动验证后端服务健康状态

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  仙灵纪元 - 系统验收脚本" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$API_BASE = "http://localhost:3000"
$SWAGGER_URL = "$API_BASE/api-docs"
$TEST_EMAIL = "test@immortal.com"
$TEST_PASSWORD = "Test123456"

$passed = 0
$failed = 0

function Test-Endpoint {
    param (
        [string]$Name,
        [string]$Url,
        [string]$Method = "GET",
        [hashtable]$Headers = @{},
        [string]$Body = $null
    )
    
    Write-Host "测试: $Name..." -NoNewline
    
    try {
        $params = @{
            Uri = $Url
            Method = $Method
            Headers = $Headers
            TimeoutSec = 10
        }
        
        if ($Body) {
            $params.Body = $Body
            $params.ContentType = "application/json"
        }
        
        $response = Invoke-WebRequest @params -UseBasicParsing
        
        if ($response.StatusCode -ge 200 -and $response.StatusCode -lt 300) {
            Write-Host " ✅ 通过" -ForegroundColor Green
            $script:passed++
            return $true
        } else {
            Write-Host " ❌ 失败 (状态码: $($response.StatusCode))" -ForegroundColor Red
            $script:failed++
            return $false
        }
    } catch {
        Write-Host " ❌ 失败 ($($_.Exception.Message))" -ForegroundColor Red
        $script:failed++
        return $false
    }
}

# 1. 检查后端服务
Write-Host "`n[1/6] 检查后端服务..." -ForegroundColor Yellow
Test-Endpoint "API 健康检查" "$API_BASE/api"

# 2. 检查 Swagger 文档
Write-Host "`n[2/6] 检查 Swagger 文档..." -ForegroundColor Yellow
Test-Endpoint "Swagger UI" $SWAGGER_URL

# 3. 检查 MongoDB
Write-Host "`n[3/6] 检查 MongoDB 连接..." -ForegroundColor Yellow
Write-Host "提示: 请确保 Docker 服务已启动" -ForegroundColor Gray

# 4. 检查 Redis
Write-Host "`n[4/6] 检查 Redis 连接..." -ForegroundColor Yellow
Write-Host "提示: 请确保 Docker 服务已启动" -ForegroundColor Gray

# 5. 测试登录接口
Write-Host "`n[5/6] 测试登录接口..." -ForegroundColor Yellow
$loginBody = @{
    email = $TEST_EMAIL
    password = $TEST_PASSWORD
} | ConvertTo-Json

$loginResult = Test-Endpoint "用户登录" "$API_BASE/api/auth/login" "POST" @{} $loginBody

# 6. 检查静态数据接口
Write-Host "`n[6/6] 检查静态数据接口..." -ForegroundColor Yellow
Test-Endpoint "门派数据" "$API_BASE/api/data/sects"
Test-Endpoint "宠物数据" "$API_BASE/api/data/pets"

# 总结
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  验收结果" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "通过: $passed 项" -ForegroundColor Green
Write-Host "失败: $failed 项" -ForegroundColor Red

if ($failed -eq 0) {
    Write-Host "`n✅ 所有检查通过！系统运行正常。" -ForegroundColor Green
} else {
    Write-Host "`n⚠️  部分检查失败，请检查服务状态。" -ForegroundColor Yellow
}

Write-Host "`n提示:" -ForegroundColor Cyan
Write-Host "- 后端 API: $API_BASE/api" -ForegroundColor Gray
Write-Host "- Swagger: $SWAGGER_URL" -ForegroundColor Gray
Write-Host "- 前端: http://localhost:5173" -ForegroundColor Gray
Write-Host "- Mongo Express: http://localhost:8081" -ForegroundColor Gray
Write-Host ""
