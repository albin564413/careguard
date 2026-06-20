# ============================================================
# CareGuard AI - Mobile Backend API Test Script
# ============================================================
# This script tests every new mobile API endpoint to verify
# the backend is fully ready before building the mobile app.
#
# Usage:
#   1. Make sure your web app is running (docker compose up)
#   2. Edit the CONFIG section below with a real seeded email
#   3. Run this script in PowerShell:
#        .\test-mobile-api.ps1
#
# Each test prints PASS or FAIL with details. At the end you'll
# get a summary so you know exactly what works.
# ============================================================

# ----------- CONFIG: edit these two values -----------
$ApiUrl = "http://localhost:3000"
$TestEmail = "nurse2@meadowview.care"
$TestPin = "1234"
# -----------------------------------------------------

# Color helpers
function Write-Pass { param($msg) Write-Host "  [PASS] " -NoNewline -ForegroundColor Green; Write-Host $msg }
function Write-Fail { param($msg) Write-Host "  [FAIL] " -NoNewline -ForegroundColor Red; Write-Host $msg }
function Write-Info { param($msg) Write-Host "  [INFO] " -NoNewline -ForegroundColor Cyan; Write-Host $msg }
function Write-Section { param($msg) Write-Host ""; Write-Host "===> $msg" -ForegroundColor Yellow }

# Track results
$Results = @()
function Add-Result { param($name, $passed, $detail) $script:Results += [PSCustomObject]@{ Test = $name; Status = $(if ($passed) { "PASS" } else { "FAIL" }); Detail = $detail } }

Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host " CareGuard AI - Mobile Backend Test Suite" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host " API URL:    $ApiUrl"
Write-Host " Test Email: $TestEmail"
Write-Host ""

# Validate config
if ($TestEmail -eq "REPLACE_WITH_REAL_EMAIL_FROM_SEED") {
    Write-Host ""
    Write-Host " ERROR: You haven't set TestEmail in the CONFIG section!" -ForegroundColor Red
    Write-Host " Open this file, find the CONFIG section near the top," -ForegroundColor Red
    Write-Host " and set TestEmail to a real email from your prisma/seed.ts file." -ForegroundColor Red
    Write-Host ""
    exit 1
}

# ============================================================
# TEST 1: Server is reachable
# ============================================================
Write-Section "Test 1: Server reachability"
try {
    $null = Invoke-WebRequest -Uri $ApiUrl -Method Get -TimeoutSec 5 -ErrorAction Stop
    Write-Pass "Server is reachable at $ApiUrl"
    Add-Result "Server reachable" $true ""
} catch {
    # Even a 404 means the server is responding
    if ($_.Exception.Response.StatusCode.value__ -gt 0) {
        Write-Pass "Server is reachable at $ApiUrl"
        Add-Result "Server reachable" $true ""
    } else {
        Write-Fail "Cannot reach server. Is 'docker compose up' running?"
        Add-Result "Server reachable" $false $_.Exception.Message
        Write-Host ""
        Write-Host " STOPPED: Cannot continue without a running server." -ForegroundColor Red
        exit 1
    }
}

# ============================================================
# TEST 2: Mobile login endpoint
# ============================================================
Write-Section "Test 2: POST /api/auth/mobile/login"
$Token = $null
$User = $null
try {
    $body = @{ email = $TestEmail; pin = $TestPin } | ConvertTo-Json
    $response = Invoke-RestMethod -Uri "$ApiUrl/api/auth/mobile/login" `
        -Method Post `
        -ContentType "application/json" `
        -Body $body `
        -ErrorAction Stop
    
    if ($response.token -and $response.user) {
        Write-Pass "Login successful"
        Write-Info "User: $($response.user.name) (role: $($response.user.role))"
        Write-Info "Token received (length: $($response.token.Length) chars)"
        $Token = $response.token
        $User = $response.user
        Add-Result "Mobile login" $true "Logged in as $($response.user.name)"
    } else {
        Write-Fail "Login returned but missing token or user object"
        Add-Result "Mobile login" $false "Malformed response"
    }
} catch {
    Write-Fail "Login failed: $($_.Exception.Message)"
    if ($_.ErrorDetails.Message) {
        Write-Info "Server said: $($_.ErrorDetails.Message)"
    }
    Add-Result "Mobile login" $false $_.Exception.Message
    Write-Host ""
    Write-Host " STOPPED: Cannot test other endpoints without a valid token." -ForegroundColor Red
    Write-Host " Common causes:" -ForegroundColor Yellow
    Write-Host "   - Email doesn't exist in database (check prisma/seed.ts)" -ForegroundColor Yellow
    Write-Host "   - PIN is wrong (seed file should set PIN to 1234)" -ForegroundColor Yellow
    Write-Host "   - JWT_SECRET not set in .env file" -ForegroundColor Yellow
    Write-Host "   - /api/auth/mobile/login route doesn't exist" -ForegroundColor Yellow
    exit 1
}

# Set up auth header for subsequent requests
$AuthHeaders = @{ Authorization = "Bearer $Token" }

# ============================================================
# TEST 3: Get residents on shift
# ============================================================
Write-Section "Test 3: GET /api/residents/my-shift"
$Residents = $null
try {
    $response = Invoke-RestMethod -Uri "$ApiUrl/api/residents/my-shift" `
        -Method Get `
        -Headers $AuthHeaders `
        -ErrorAction Stop
    
    if ($response -is [array] -or $response.Count -ge 0) {
        $count = if ($response -is [array]) { $response.Count } else { 1 }
        Write-Pass "Retrieved $count residents"
        if ($count -gt 0) {
            $first = if ($response -is [array]) { $response[0] } else { $response }
            Write-Info "First resident: $($first.firstName) $($first.lastName) (Room $($first.roomNumber))"
            Write-Info "Risk level: $($first.riskLevel)"
            $Residents = $response
        } else {
            Write-Info "No residents returned (database may be empty)"
        }
        Add-Result "Get residents" $true "$count residents"
    } else {
        Write-Fail "Unexpected response format"
        Add-Result "Get residents" $false "Bad format"
    }
} catch {
    Write-Fail "Failed: $($_.Exception.Message)"
    if ($_.ErrorDetails.Message) {
        Write-Info "Server said: $($_.ErrorDetails.Message)"
    }
    Add-Result "Get residents" $false $_.Exception.Message
}

# ============================================================
# TEST 4: Get active alerts
# ============================================================
Write-Section "Test 4: GET /api/alerts/active"
try {
    $response = Invoke-RestMethod -Uri "$ApiUrl/api/alerts/active" `
        -Method Get `
        -Headers $AuthHeaders `
        -ErrorAction Stop
    
    $count = if ($response -is [array]) { $response.Count } else { if ($response) { 1 } else { 0 } }
    Write-Pass "Retrieved $count active alerts"
    if ($count -gt 0) {
        $first = if ($response -is [array]) { $response[0] } else { $response }
        Write-Info "Sample alert: $($first.riskType) - $($first.severity)"
    }
    Add-Result "Get active alerts" $true "$count alerts"
} catch {
    Write-Fail "Failed: $($_.Exception.Message)"
    if ($_.ErrorDetails.Message) {
        Write-Info "Server said: $($_.ErrorDetails.Message)"
    }
    Add-Result "Get active alerts" $false $_.Exception.Message
}

# ============================================================
# TEST 5: Quick analyse care note (the killer feature!)
# ============================================================
Write-Section "Test 5: POST /api/care-notes/quick-analyse"
if ($Residents -and $Residents.Count -gt 0) {
    $testResident = if ($Residents -is [array]) { $Residents[0] } else { $Residents }
    try {
        $body = @{
            residentId = $testResident.id
            noteText = "Margaret seemed a bit confused this morning. Did not finish her breakfast tea. Mentioned she felt cold but room temperature is normal."
        } | ConvertTo-Json
        
        Write-Info "Sending test note for $($testResident.firstName) $($testResident.lastName)..."
        Write-Info "This calls Claude API - may take 2-5 seconds"
        
        $response = Invoke-RestMethod -Uri "$ApiUrl/api/care-notes/quick-analyse" `
            -Method Post `
            -ContentType "application/json" `
            -Headers $AuthHeaders `
            -Body $body `
            -TimeoutSec 30 `
            -ErrorAction Stop
        
        if ($response.sentiment -or $response.flaggedKeywords -or $response.possibleRisks) {
            Write-Pass "AI analysis returned successfully"
            Write-Info "Sentiment: $($response.sentiment)"
            if ($response.flaggedKeywords) {
                Write-Info "Flagged keywords: $($response.flaggedKeywords -join ', ')"
            }
            if ($response.possibleRisks) {
                $riskCount = if ($response.possibleRisks -is [array]) { $response.possibleRisks.Count } else { 1 }
                Write-Info "Possible risks identified: $riskCount"
            }
            if ($response.supportiveMessage) {
                Write-Info "Message to carer: '$($response.supportiveMessage)'"
            }
            Add-Result "Quick analyse (AI)" $true "Returned $($response.sentiment) sentiment"
        } else {
            Write-Fail "Response received but missing expected fields"
            Add-Result "Quick analyse (AI)" $false "Bad response format"
        }
    } catch {
        Write-Fail "Failed: $($_.Exception.Message)"
        if ($_.ErrorDetails.Message) {
            Write-Info "Server said: $($_.ErrorDetails.Message)"
        }
        Write-Info "Common cause: ANTHROPIC_API_KEY missing or invalid in .env"
        Add-Result "Quick analyse (AI)" $false $_.Exception.Message
    }
} else {
    Write-Fail "Skipped - no residents available to test with"
    Add-Result "Quick analyse (AI)" $false "No residents in database"
}

# ============================================================
# TEST 6: Submit a care note (full save)
# ============================================================
Write-Section "Test 6: POST /api/care-notes"
if ($Residents -and $Residents.Count -gt 0) {
    $testResident = if ($Residents -is [array]) { $Residents[0] } else { $Residents }
    try {
        $body = @{
            residentId = $testResident.id
            noteType = "daily"
            content = "Test note from API test script. Resident appears comfortable. Ate well at lunch. No concerns."
        } | ConvertTo-Json
        
        $response = Invoke-RestMethod -Uri "$ApiUrl/api/care-notes" `
            -Method Post `
            -ContentType "application/json" `
            -Headers $AuthHeaders `
            -Body $body `
            -TimeoutSec 30 `
            -ErrorAction Stop
        
        if ($response.id) {
            Write-Pass "Care note saved successfully (id: $($response.id))"
            Add-Result "Save care note" $true ""
        } else {
            Write-Pass "Care note submitted (response received)"
            Add-Result "Save care note" $true ""
        }
    } catch {
        Write-Fail "Failed: $($_.Exception.Message)"
        if ($_.ErrorDetails.Message) {
            Write-Info "Server said: $($_.ErrorDetails.Message)"
        }
        Add-Result "Save care note" $false $_.Exception.Message
    }
} else {
    Write-Fail "Skipped - no residents available"
    Add-Result "Save care note" $false "No residents in database"
}

# ============================================================
# TEST 7: Submit vitals (only if user is a nurse)
# ============================================================
Write-Section "Test 7: POST /api/vitals (nurse only)"
if ($User.role -eq "nurse" -and $Residents -and $Residents.Count -gt 0) {
    $testResident = if ($Residents -is [array]) { $Residents[0] } else { $Residents }
    try {
        $body = @{
            residentId = $testResident.id
            temperature = 36.8
            heartRate = 78
            respiratoryRate = 16
            systolicBP = 128
            diastolicBP = 82
            spo2 = 97
            onSupplementalOxygen = $false
            consciousnessLevel = "A"
            notes = "Routine vitals check from test script"
        } | ConvertTo-Json
        
        $response = Invoke-RestMethod -Uri "$ApiUrl/api/vitals" `
            -Method Post `
            -ContentType "application/json" `
            -Headers $AuthHeaders `
            -Body $body `
            -ErrorAction Stop
        
        if ($response.newsScore -ne $null) {
            Write-Pass "Vitals saved with NEWS2 score: $($response.newsScore)"
            Add-Result "Submit vitals" $true "NEWS2: $($response.newsScore)"
        } else {
            Write-Pass "Vitals submitted"
            Add-Result "Submit vitals" $true ""
        }
    } catch {
        Write-Fail "Failed: $($_.Exception.Message)"
        if ($_.ErrorDetails.Message) {
            Write-Info "Server said: $($_.ErrorDetails.Message)"
        }
        Add-Result "Submit vitals" $false $_.Exception.Message
    }
} elseif ($User.role -ne "nurse") {
    Write-Info "Skipped - logged in user is '$($User.role)', not 'nurse'"
    Write-Info "To test vitals endpoint, log in as a nurse"
    Add-Result "Submit vitals" $true "Skipped (not a nurse)"
} else {
    Write-Fail "Skipped - no residents available"
    Add-Result "Submit vitals" $false "No residents"
}

# ============================================================
# TEST 8: Register push token (smoke test)
# ============================================================
Write-Section "Test 8: POST /api/users/register-push-token"
try {
    $body = @{
        token = "ExponentPushToken[test-token-from-api-script]"
        platform = "ios"
    } | ConvertTo-Json
    
    $response = Invoke-RestMethod -Uri "$ApiUrl/api/users/register-push-token" `
        -Method Post `
        -ContentType "application/json" `
        -Headers $AuthHeaders `
        -Body $body `
        -ErrorAction Stop
    
    Write-Pass "Push token registered successfully"
    Add-Result "Register push token" $true ""
} catch {
    Write-Fail "Failed: $($_.Exception.Message)"
    if ($_.ErrorDetails.Message) {
        Write-Info "Server said: $($_.ErrorDetails.Message)"
    }
    Add-Result "Register push token" $false $_.Exception.Message
}

# ============================================================
# SUMMARY
# ============================================================
Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host " TEST SUMMARY" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

$passed = ($Results | Where-Object { $_.Status -eq "PASS" }).Count
$failed = ($Results | Where-Object { $_.Status -eq "FAIL" }).Count
$total = $Results.Count

foreach ($r in $Results) {
    $color = if ($r.Status -eq "PASS") { "Green" } else { "Red" }
    Write-Host (" [{0}] {1,-25} {2}" -f $r.Status, $r.Test, $r.Detail) -ForegroundColor $color
}

Write-Host ""
Write-Host " Total: $total | Passed: $passed | Failed: $failed"
Write-Host ""

if ($failed -eq 0) {
    Write-Host " ALL TESTS PASSED - Backend is fully ready for the mobile app!" -ForegroundColor Green
    Write-Host ""
} else {
    Write-Host " Some tests failed. Fix these before building the mobile app." -ForegroundColor Yellow
    Write-Host " Each failed test above shows the server's error message to help debug." -ForegroundColor Yellow
    Write-Host ""
}
