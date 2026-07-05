#!/bin/bash

# AWS ECS Deployment Script
# Prerequisites: AWS CLI configured, ECR repository created

set -e

AWS_REGION=${AWS_REGION:-us-east-1}
AWS_ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
ECR_REPO_NAME="ai-social-wellness-agent"
IMAGE_TAG="latest"

echo "🔧 Building Docker image..."
docker build -t $ECR_REPO_NAME:$IMAGE_TAG ./backend

echo "🏗️ Creating ECR repository (if not exists)..."
aws ecr create-repository \
  --repository-name $ECR_REPO_NAME \
  --region $AWS_REGION || echo "Repository already exists"

echo "🔐 Logging into ECR..."
aws ecr get-login-password --region $AWS_REGION | \
  docker login --username AWS --password-stdin $AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com

echo "🚀 Tagging image for ECR..."
docker tag $ECR_REPO_NAME:$IMAGE_TAG \
  $AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPO_NAME:$IMAGE_TAG

echo "📤 Pushing image to ECR..."
docker push $AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPO_NAME:$IMAGE_TAG

echo "✅ Image pushed successfully!"
echo "Image URI: $AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPO_NAME:$IMAGE_TAG"
echo ""
echo "Next steps:"
echo "1. Create an ECS cluster: aws ecs create-cluster --cluster-name ai-wellness"
echo "2. Register task definition with the image URI above"
echo "3. Create ECS service in your cluster"
echo "4. Set environment variables for MongoDB URI and OpenAI key"
