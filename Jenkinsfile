// Jenkinsfile.windows
pipeline {
    agent any

    options { timestamps() }

    parameters {
        choice(name: 'TEST_SUITE', choices: ['all', 'registration', 'login', 'datadriven'], description: 'Select test suite')
        choice(name: 'BROWSER', choices: ['chromium', 'firefox', 'webkit'], description: 'Select browser project')
        choice(name: 'MODE', choices: ['headless', 'headed'], description: 'Select execution mode')
    }

    environment {
        NODE_ENV = 'test'
        CI = '1'
        PLAYWRIGHT_HTML_OUTPUT_DIR = 'reports/html'
        PLAYWRIGHT_HTML_OPEN = 'never'
        PLAYWRIGHT_JUNIT_OUTPUT_NAME = 'reports/results.xml'
    }

    stages {
        stage('Checkout') {
            steps { checkout scm }
        }

        stage('Install Dependencies') {
            steps {
                powershell 'if (-not (Test-Path "package-lock.json")) { throw "package-lock.json is required for npm ci" }; npm ci; if ($LASTEXITCODE -ne 0) { throw "npm ci failed" }'
            }
        }

        stage('Install Playwright Browser') {
            steps {
                powershell "npx playwright install ${params.BROWSER}; if (\$LASTEXITCODE -ne 0) { throw 'Playwright browser installation failed' }; New-Item -ItemType Directory -Force -Path 'reports' | Out-Null; if ((Test-Path '.env.example') -and (-not (Test-Path '.env'))) { Copy-Item '.env.example' '.env' }"
            }
        }

        stage('Run Playwright Tests') {
            steps {
                script {
                    def testFiles = ''
                    switch (params.TEST_SUITE) {
                        case 'registration':
                            testFiles = 'AccountRegistration.spec.ts'
                            break
                        case 'login':
                            testFiles = 'Login.spec.ts'
                            break
                        case 'datadriven':
                            testFiles = 'LoginDataDriven.spec.ts'
                            break
                        case 'all':
                            testFiles = 'AccountRegistration.spec.ts Login.spec.ts LoginDataDriven.spec.ts'
                            break
                        default:
                            error("Unsupported TEST_SUITE: ${params.TEST_SUITE}")
                    }

                    def headedFlag = params.MODE == 'headed' ? '--headed' : ''
                    def command = "npx playwright test ${testFiles} --project=${params.BROWSER} ${headedFlag} --reporter=list,html,junit"
                    powershell " ${command}; if (\$LASTEXITCODE -ne 0) { throw 'Playwright tests failed' } "
                }
            }
        }
    }

    post {
        always {
            archiveArtifacts artifacts: 'reports/**,playwright-report/**,test-results/**', allowEmptyArchive: true
            junit testResults: 'reports/results.xml', allowEmptyResults: true

            publishHTML([
                allowMissing: true,
                alwaysLinkToLastBuild: true,
                keepAll: true,
                reportDir: 'reports/html',
                reportFiles: 'index.html',
                reportName: 'Playwright HTML Report'
            ])

            // Requires Email Extension Plugin and configured SMTP settings.
            emailext(
                subject: "Jenkins Build: ${env.JOB_NAME} #${env.BUILD_NUMBER} - ${currentBuild.currentResult}",
                body: "<h2>Playwright Test Report</h2><p>Job: ${env.JOB_NAME}</p><p>Build: #${env.BUILD_NUMBER}</p><p>Status: ${currentBuild.currentResult}</p><p>Suite: ${params.TEST_SUITE}</p><p>Browser: ${params.BROWSER}</p><p>Mode: ${params.MODE}</p><p><a href='${env.BUILD_URL}'>Open Jenkins Build</a></p>",
                to: "pujithareddy907@gmail.com",
                mimeType: "text/html"
            )
        }
    }
}
