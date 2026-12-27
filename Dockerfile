# Use the official Node.js 23 image from Amazon ECR Public Gallery
FROM public.ecr.aws/docker/library/node:23

WORKDIR /app

# Build the version published in the assignment repository.
RUN git clone https://github.com/lym3188312338/bth012-assignment1.git .

ENTRYPOINT ["node", "src/index.js"]
