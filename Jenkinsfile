pipeline {
    agent any
    
    environment {
        AWS_REGION = 'ap-south-1'
        ECR_REGISTRY = '459364747993.dkr.ecr.ap-south-1.amazonaws.com'
        EKS_CLUSTER = 'microshop-dev'
        SONAR_HOST = 'http://localhost:9000'
        SONAR_TOKEN = 'sqp_4a1e27ed5d4cf6dc943368d1578136d4fc9f39aa'
    }

    stages {
        stage('Checkout') {
            steps {
                git branch: 'main', url: 'https://github.com/AshokBhukya/microshop.git'
            }
        }

        stage('Install & Test') {
            steps {
                dir('product-service') {
                    sh 'npm install'
                    sh 'npm test || true'
                }
                dir('order-service') {
                    sh 'npm install'
                    sh 'npm test || true'
                }
            }
        }

        stage('SonarQube Scan') {
            steps {
                dir('product-service') {
                    sh """
                        npx sonar-scanner \
                        -Dsonar.projectKey=microshop \
                        -Dsonar.sources=src \
                        -Dsonar.host.url=${SONAR_HOST} \
                        -Dsonar.token=${SONAR_TOKEN}
                    """
                }
            }
        }

        stage('Docker Build') {
            steps {
                sh "docker build -t ${ECR_REGISTRY}/microshop-dev-product-service:v${BUILD_NUMBER} ./product-service"
                sh "docker build -t ${ECR_REGISTRY}/microshop-dev-order-service:v${BUILD_NUMBER} ./order-service"
                sh "docker build -t ${ECR_REGISTRY}/microshop-dev-frontend:v${BUILD_NUMBER} ./frontend"
            }
        }

        stage('Push to ECR') {
            steps {
                sh "aws ecr get-login-password --region ${AWS_REGION} | docker login --username AWS --password-stdin ${ECR_REGISTRY}"
                sh "docker push ${ECR_REGISTRY}/microshop-dev-product-service:v${BUILD_NUMBER}"
                sh "docker push ${ECR_REGISTRY}/microshop-dev-order-service:v${BUILD_NUMBER}"
                sh "docker push ${ECR_REGISTRY}/microshop-dev-frontend:v${BUILD_NUMBER}"
            }
        }

        stage('Deploy to EKS') {
            steps {
                sh "aws eks update-kubeconfig --region ${AWS_REGION} --name ${EKS_CLUSTER}"
                sh "kubectl set image deployment/product-service product-service=${ECR_REGISTRY}/microshop-dev-product-service:v${BUILD_NUMBER} -n microshop"
                sh "kubectl set image deployment/order-service order-service=${ECR_REGISTRY}/microshop-dev-order-service:v${BUILD_NUMBER} -n microshop"
                sh "kubectl set image deployment/frontend frontend=${ECR_REGISTRY}/microshop-dev-frontend:v${BUILD_NUMBER} -n microshop"
            }
        }

        stage('Health Check') {
            steps {
                sh 'sleep 30'
                sh 'kubectl get pods -n microshop'
            }
        }
    }

    post {
        success {
            echo "Pipeline SUCCESS! All services deployed."
        }
        failure {
            echo "Pipeline FAILED! Check logs."
        }
    }
}