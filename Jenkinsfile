pipeline {
    agent any

    options {
        timestamps()
        timeout(time: 30, unit: 'MINUTES')
    }

    environment {
        CI = 'true'
        PLAYWRIGHT_JUNIT_OUTPUT_NAME = 'test-results/junit.xml'
    }

    stages {
        stage('Checkout') {
            steps {
                // Jenkins checks out the source code from the configured repository.
                checkout scm
            }
        }

        stage('Install Dependencies') {
            steps {
                sh '''
                    if [ -f package-lock.json ]; then
                        npm ci
                    else
                        npm install
                    fi
                '''
            }
        }

        stage('Install Playwright Browsers') {
            steps {
                sh 'npx playwright install --with-deps'
            }
        }

        stage('Run Playwright Tests') {
            steps {
                sh '''
                    mkdir -p test-results
                    npx playwright test AccountRegistration.spec.ts Login.spec.ts LoginDataDriven.spec.ts --reporter=list,html,junit
                '''
            }
        }
    }

    post {
        always {
            // Publish JUnit results when the XML file was generated.
            junit testResults: 'test-results/junit.xml', allowEmptyResults: true

            // Keep Playwright's HTML report and test output as Jenkins artifacts.
            archiveArtifacts artifacts: 'playwright-report/**, test-results/**', allowEmptyArchive: true

            // Retain the HTML report in the Jenkins build UI when the plugin is installed.
            publishHTML(target: [
                reportDir: 'playwright-report',
                reportFiles: 'index.html',
                reportName: 'Playwright HTML Report',
                allowMissing: true,
                alwaysLinkToLastBuild: true,
                keepAll: true
            ])
        }
    }
}
